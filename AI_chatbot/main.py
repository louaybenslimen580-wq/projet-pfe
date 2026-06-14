import os
import uuid
import json
import logging
import time
from datetime import datetime
from typing import Optional, List, Dict, Any

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine

# Load environment variables from .env file
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Log Monitoring Assistant")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "YOUR_KEY_HERE")
MODEL_NAME = os.getenv("MODEL_NAME", "openrouter/free")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

# Database Configuration
DB_SERVER = os.getenv("DB_SERVER", "localhost")
DB_USER = os.getenv("DB_USER", "")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

# Monitoring Platform Database
MONITORING_DB_NAME = os.getenv("MONITORING_DB_NAME", "dbMonitoringPlatform")
MONITORING_DB_LOGS_TABLE = os.getenv("MONITORING_DB_LOGS_TABLE", "dbo.Logs")

# Library Database
LIBRARY_DB_NAME = os.getenv("LIBRARY_DB_NAME", "LibraryDb")

# Function to create a database engine for a specific database
def create_db_engine(database_name: str) -> Optional[Engine]:
    """Helper to create a SQLAlchemy engine for a specific database."""
    try:
        # Construct SQL Server connection string
        if DB_USER and DB_PASSWORD:
            connection_string = (
                f"mssql+pyodbc://{DB_USER}:{DB_PASSWORD}@{DB_SERVER}/{database_name}?"
                "driver=ODBC+Driver+17+for+SQL+Server"
            )
        else:
            # Use Windows Authentication
            connection_string = (
                f"mssql+pyodbc://@{DB_SERVER}/{database_name}?"
                "driver=ODBC+Driver+17+for+SQL+Server&Trusted_Connection=yes"
            )
        
        engine = create_engine(
            connection_string,
            pool_pre_ping=True,
            pool_recycle=3600,
            connect_args={"timeout": 30}
        )
        
        # Test the connection
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        
        logger.info(f"Created and tested database engine for: {database_name}")
        return engine
    except Exception as e:
        logger.error(f"Failed to create database engine for {database_name}: {e}")
        return None

# Initialize both database engines
monitoring_db_engine: Optional[Engine] = create_db_engine(MONITORING_DB_NAME)
library_db_engine: Optional[Engine] = create_db_engine(LIBRARY_DB_NAME)

# Helper to convert datetime objects to ISO strings
def convert_datetimes(obj: Any) -> Any:
    if isinstance(obj, datetime):
        return obj.isoformat()
    elif isinstance(obj, dict):
        return {key: convert_datetimes(value) for key, value in obj.items()}
    elif isinstance(obj, list):
        return [convert_datetimes(item) for item in obj]
    else:
        return obj

# Helper to run queries on a specific database
def run_query(database: str, sql: str, params: Dict[str, Any] = None) -> List[Dict[str, Any]]:
    """Run a SQL query on the specified database (monitoring or library)."""
    params = params or {}
    
    if database == "monitoring":
        engine = monitoring_db_engine
    elif database == "library":
        engine = library_db_engine
    else:
        return [{"error": f"Unknown database: {database}"}]
    
    if not engine:
        return [{"error": f"Database connection not configured for: {database}"}]
    
    try:
        with engine.connect() as connection:
            result = connection.execute(text(sql), params)
            rows = [dict(row._mapping) for row in result]
            return convert_datetimes(rows)
    except Exception as e:
        logger.error(f"Database query error on {database}: {e}")
        return [{"error": str(e)}]

# In-memory conversation history
conversation_history: Dict[str, List[Dict[str, Any]]] = {}

# --- Helper Functions ---

async def call_openrouter(client: httpx.AsyncClient, payload: Dict[str, Any], max_retries: int = 5) -> Dict[str, Any]:
    """Helper to call OpenRouter API with retries for rate limits."""
    for attempt in range(max_retries):
        try:
            response = await client.post(
                OPENROUTER_URL,
                headers={
                    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                    "HTTP-Referer": "https://github.com/trae-ai",
                },
                json=payload,
                timeout=120.0
            )
            
            if response.status_code == 200:
                return response.json()
            elif response.status_code == 429:
                wait_time = (attempt + 1) * 2
                logger.warning(f"Rate limited (429). Waiting {wait_time}s before retry... (Attempt {attempt+1}/{max_retries})")
                time.sleep(wait_time)
            else:
                raise HTTPException(status_code=response.status_code, detail=f"OpenRouter error: {response.text}")
        except httpx.TimeoutException:
            wait_time = (attempt + 1) * 2
            logger.warning(f"Request timed out. Waiting {wait_time}s before retry... (Attempt {attempt+1}/{max_retries})")
            time.sleep(wait_time)
    
    raise HTTPException(status_code=429, detail="Max retries exceeded due to rate limiting. Please try again later.")

def _parse_time_window(time_window: str) -> str:
    """
    Safely parse time_window string into SQL Server DATEADD expression.
    Returns SQL snippet (not a parameter - it's SQL code).
    """
    time_window = time_window.lower().strip()
    
    if time_window.endswith('h'):
        try:
            hours = int(time_window[:-1])
            if hours > 0:
                return f"DATEADD(HOUR, -{hours}, SYSDATETIME())"
        except ValueError:
            pass
    elif time_window.endswith('d'):
        try:
            days = int(time_window[:-1])
            if days > 0:
                return f"DATEADD(DAY, -{days}, SYSDATETIME())"
        except ValueError:
            pass
    elif time_window.endswith('m'):
        try:
            minutes = int(time_window[:-1])
            if minutes > 0:
                return f"DATEADD(MINUTE, -{minutes}, SYSDATETIME())"
        except ValueError:
            pass
    
    logger.warning(f"Invalid time_window '{time_window}', defaulting to 1 hour")
    return "DATEADD(HOUR, -1, SYSDATETIME())"

# --- Log Monitoring Functions (dbMonitoringPlatform Database) ---

def search_logs(query: str, time_window: str, top_n: int = 10, **kwargs) -> List[str]:
    """
    Search logs for a specific query within a time window.
    
    Args:
        query: The search term or regex.
        time_window: Time range (e.g., '1h', '24h', '7d', '30m').
        top_n: Maximum number of results to return.
    """
    logger.info(f"Searching logs: query='{query}', window='{time_window}', top={top_n}")
    
    time_filter_sql = _parse_time_window(time_window)
    top_n = min(max(top_n, 1), 100)
    
    where_conditions = [f"Timestamp >= {time_filter_sql}"]
    params = {}
    
    if query and query not in ('.*', '*') and query.strip():
        sql_query = query.replace('.*', '%').replace('*', '%')
        where_conditions.append("Message LIKE :query")
        params["query"] = f"%{sql_query}%"
    
    where_clause = " AND ".join(where_conditions)
    
    sql = f"""
        SELECT TOP {top_n} Timestamp, Message, Level 
        FROM {MONITORING_DB_LOGS_TABLE} 
        WHERE {where_clause}
        ORDER BY Timestamp DESC
    """

    results = run_query("monitoring", sql, params)
    
    if not results:
        return {"status": "success", "message": "No logs found in the specified time window.", "logs": []}
    
    if "error" in results[0]:
        return {"status": "error", "message": f"Database error: {results[0].get('error', 'Unknown error')}", "logs": []}
    
    formatted_logs = []
    for r in results:
        formatted_logs.append({
            "timestamp": str(r['Timestamp']),
            "level": str(r['Level']),
            "message": str(r['Message'])
        })
    
    return {
        "status": "success", 
        "message": f"Found {len(formatted_logs)} log entries in the specified time window.",
        "logs": formatted_logs
    }

def get_error_summary(time_window: str, **kwargs) -> Dict[str, Any]:
    """
    Get a summary of errors within a time window.
    
    Args:
        time_window: Time range (e.g., '1h', '24h', '7d').
    """
    logger.info(f"Getting error summary: window='{time_window}'")
    
    time_filter_sql = _parse_time_window(time_window)
    
    sql = f"""
        SELECT Level, COUNT(*) as count 
        FROM {MONITORING_DB_LOGS_TABLE} 
        WHERE Level IN ('Error', 'Critical', 'Exception')
        AND Timestamp >= {time_filter_sql}
        GROUP BY Level
        ORDER BY count DESC
    """

    results = run_query("monitoring", sql, {})
    
    if not results:
        return {"total_errors": 0, "top_error_types": [], "message": "No errors found in the specified time window."}
    
    if "error" in results[0]:
        return {"total_errors": 0, "top_error_types": [], "error": results[0].get("error")}
    
    total = sum(r['count'] for r in results)
    types = [f"{r['Level']} ({r['count']})" for r in results]
    
    return {"total_errors": total, "top_error_types": types}

# --- Library Database Functions (LibraryDb Database) ---

def search_books(title: str = None, author: str = None, category: str = None, top_n: int = 20, **kwargs) -> List[Dict[str, Any]]:
    """
    Search for books in the library database.
    
    Args:
        title: Search by book title (Nom).
        author: Search by book author (Auteur).
        category: Search by book category (Categorie).
        top_n: Maximum number of results to return.
    """
    logger.info(f"Searching books: title='{title}', author='{author}', category='{category}'")
    
    top_n = min(max(top_n, 1), 100)
    where_conditions = []
    params = {}
    
    if title and title.strip():
        where_conditions.append("Nom LIKE :title")
        params["title"] = f"%{title}%"
    if author and author.strip():
        where_conditions.append("Auteur LIKE :author")
        params["author"] = f"%{author}%"
    if category and category.strip():
        where_conditions.append("Categorie LIKE :category")
        params["category"] = f"%{category}%"
    
    where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"
    
    sql = f"""
        SELECT TOP {top_n} Id, Nom, ISBN, Auteur, DateEdition, Categorie, Available
        FROM dbo.Books
        WHERE {where_clause}
        ORDER BY Nom ASC
    """
    
    results = run_query("library", sql, params)
    
    if not results or "error" in results[0]:
        return results or [{"error": "No books found."}]
    
    return results

def get_borrowers(name: str = None, email: str = None, top_n: int = 20, **kwargs) -> List[Dict[str, Any]]:
    """
    Search for library borrowers.
    
    Args:
        name: Search by borrower name.
        email: Search by borrower email.
        top_n: Maximum number of results to return.
    """
    logger.info(f"Searching borrowers: name='{name}', email='{email}'")
    
    top_n = min(max(top_n, 1), 100)
    where_conditions = []
    params = {}
    
    if name and name.strip():
        where_conditions.append("Name LIKE :name")
        params["name"] = f"%{name}%"
    if email and email.strip():
        where_conditions.append("Email LIKE :email")
        params["email"] = f"%{email}%"
    
    where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"
    
    sql = f"""
        SELECT TOP {top_n} Id, Name, Email
        FROM dbo.Borrowers
        WHERE {where_clause}
        ORDER BY Name ASC
    """
    
    results = run_query("library", sql, params)
    
    if not results or "error" in results[0]:
        return results or [{"error": "No borrowers found."}]
    
    return results

def get_borrowings(book_id: int = None, borrower_id: int = None, only_active: bool = True, top_n: int = 20, **kwargs) -> List[Dict[str, Any]]:
    """
    Get book borrowings from the library.
    
    Args:
        book_id: Filter by specific book ID.
        borrower_id: Filter by specific borrower ID.
        only_active: If True, return only unreturned borrowings.
        top_n: Maximum number of results to return.
    """
    logger.info(f"Getting borrowings: book_id={book_id}, borrower_id={borrower_id}, active={only_active}")
    
    top_n = min(max(top_n, 1), 100)
    where_conditions = []
    params = {}
    
    if book_id:
        where_conditions.append("BookId = :book_id")
        params["book_id"] = book_id
    if borrower_id:
        where_conditions.append("BorrowerId = :borrower_id")
        params["borrower_id"] = borrower_id
    if only_active:
        where_conditions.append("ReturnedAt IS NULL")
    
    where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"
    
    sql = f"""
        SELECT TOP {top_n} 
            b.Id, b.BookId, b.BorrowerId, b.BorrowedAt, b.ReturnedAt,
            bo.Nom as BookName, br.Name as BorrowerName
        FROM dbo.Borrowings b
        INNER JOIN dbo.Books bo ON b.BookId = bo.Id
        INNER JOIN dbo.Borrowers br ON b.BorrowerId = br.Id
        WHERE {where_clause}
        ORDER BY BorrowedAt DESC
    """
    
    results = run_query("library", sql, params)
    
    if not results or "error" in results[0]:
        return results or [{"error": "No borrowings found."}]
    
    return results

def get_reservations(book_id: int = None, borrower_id: int = None, top_n: int = 20, **kwargs) -> List[Dict[str, Any]]:
    """
    Get book reservations from the library.
    
    Args:
        book_id: Filter by specific book ID.
        borrower_id: Filter by specific borrower ID.
        top_n: Maximum number of results to return.
    """
    logger.info(f"Getting reservations: book_id={book_id}, borrower_id={borrower_id}")
    
    top_n = min(max(top_n, 1), 100)
    where_conditions = []
    params = {}
    
    if book_id:
        where_conditions.append("BookId = :book_id")
        params["book_id"] = book_id
    if borrower_id:
        where_conditions.append("BorrowerId = :borrower_id")
        params["borrower_id"] = borrower_id
    
    where_clause = " AND ".join(where_conditions) if where_conditions else "1=1"
    
    sql = f"""
        SELECT TOP {top_n} 
            r.Id, r.DateReservation, r.BookId, r.BorrowerId,
            bo.Nom as BookName, br.Name as BorrowerName
        FROM dbo.Reservations r
        INNER JOIN dbo.Books bo ON r.BookId = bo.Id
        INNER JOIN dbo.Borrowers br ON r.BorrowerId = br.Id
        WHERE {where_clause}
        ORDER BY DateReservation DESC
    """
    
    results = run_query("library", sql, params)
    
    if not results or "error" in results[0]:
        return results or [{"error": "No reservations found."}]
    
    return results

# Tool definitions for the LLM
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_logs",
            "description": "Search logs for a specific query within a time window. Returns structured log data with timestamps, levels, and messages from the monitoring database.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "The search term or regex pattern. Use empty string to get all logs."},
                    "time_window": {"type": "string", "description": "Time range (e.g., '1h', '24h', '7d', '30m')."},
                    "top_n": {"type": "integer", "description": "Maximum number of results to return (default 10)."}
                },
                "required": ["query", "time_window"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_error_summary",
            "description": "Get a summary of errors within a time window from the monitoring database.",
            "parameters": {
                "type": "object",
                "properties": {
                    "time_window": {"type": "string", "description": "Time range (e.g., '1h', '24h', '7d')."}
                },
                "required": ["time_window"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "search_books",
            "description": "Search for books in the library database. Can search by title, author, or category.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string", "description": "Search by book title (Nom)."},
                    "author": {"type": "string", "description": "Search by book author (Auteur)."},
                    "category": {"type": "string", "description": "Search by book category (Categorie)."},
                    "top_n": {"type": "integer", "description": "Maximum number of results to return (default 20)."}
                },
                "required": []
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_borrowers",
            "description": "Search for borrowers in the library database.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {"type": "string", "description": "Search by borrower name."},
                    "email": {"type": "string", "description": "Search by borrower email."},
                    "top_n": {"type": "integer", "description": "Maximum number of results to return (default 20)."}
                },
                "required": []
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_borrowings",
            "description": "Get book borrowings from the library. Can filter by book, borrower, and whether the book is still borrowed.",
            "parameters": {
                "type": "object",
                "properties": {
                    "book_id": {"type": "integer", "description": "Filter by specific book ID."},
                    "borrower_id": {"type": "integer", "description": "Filter by specific borrower ID."},
                    "only_active": {"type": "boolean", "description": "If True, return only unreturned borrowings (default True)."},
                    "top_n": {"type": "integer", "description": "Maximum number of results to return (default 20)."}
                },
                "required": []
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "get_reservations",
            "description": "Get book reservations from the library. Can filter by book or borrower.",
            "parameters": {
                "type": "object",
                "properties": {
                    "book_id": {"type": "integer", "description": "Filter by specific book ID."},
                    "borrower_id": {"type": "integer", "description": "Filter by specific borrower ID."},
                    "top_n": {"type": "integer", "description": "Maximum number of results to return (default 20)."}
                },
                "required": []
            }
        }
    }
]

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    conversation_id: str

@app.get("/health")
async def health_check():
    monitoring_status = "connected" if monitoring_db_engine else "not connected"
    library_status = "connected" if library_db_engine else "not connected"
    
    return {
        "status": "ok",
        "model": MODEL_NAME,
        "databases": {
            "monitoring": monitoring_status,
            "library": library_status
        }
    }

@app.get("/test-db")
async def test_db():
    """Test endpoint to verify database connectivity and table access for both databases."""
    results = {}
    
    # Test Monitoring Database
    if monitoring_db_engine:
        try:
            with monitoring_db_engine.connect() as conn:
                db_name = conn.execute(text("SELECT DB_NAME()")).scalar()
            
            with monitoring_db_engine.connect() as conn:
                table_check = conn.execute(
                    text("""
                        SELECT COUNT(*) 
                        FROM INFORMATION_SCHEMA.TABLES 
                        WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = :table_name
                    """),
                    {"table_name": MONITORING_DB_LOGS_TABLE.split('.')[-1]}
                ).scalar()
            
            results["monitoring"] = {
                "status": "ok",
                "database": db_name,
                "table_exists": bool(table_check)
            }
        except Exception as e:
            logger.error(f"Monitoring DB test failed: {e}")
            results["monitoring"] = {"status": "error", "message": str(e)}
    else:
        results["monitoring"] = {"status": "not connected"}
    
    # Test Library Database
    if library_db_engine:
        try:
            with library_db_engine.connect() as conn:
                db_name = conn.execute(text("SELECT DB_NAME()")).scalar()
            
            with library_db_engine.connect() as conn:
                tables = conn.execute(
                    text("SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'dbo'")
                ).fetchall()
                table_list = [t[0] for t in tables]
            
            results["library"] = {
                "status": "ok",
                "database": db_name,
                "tables": table_list
            }
        except Exception as e:
            logger.error(f"Library DB test failed: {e}")
            results["library"] = {"status": "error", "message": str(e)}
    else:
        results["library"] = {"status": "not connected"}
    
    return results

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Main chat endpoint that processes user questions and uses tool calling
    to interact with log monitoring functions and library database.
    """
    conv_id = request.conversation_id or str(uuid.uuid4())
    
    if conv_id not in conversation_history:
        conversation_history[conv_id] = [
            {
                "role": "system",
                "content": (
                    "You are a highly skilled AI assistant with access to two databases:\n"
                    "1. **Log Monitoring Platform**: Database named `dbMonitoringPlatform` - use tools `search_logs` and `get_error_summary`\n"
                    "2. **Library Management System**: Database named `LibraryDb` - use tools `search_books`, `get_borrowers`, `get_borrowings`, and `get_reservations`\n"
                    "\n"
                    "### Core Guidelines for Responses:\n"
                    "- **NEVER fabricate data - always use the tools to get real information\n"
                    "- **Write in clear, natural, conversational prose—like a helpful expert explaining something clearly\n"
                    "- **Use markdown extensively**:\n"
                    "  - Headings (##, ###) for sections\n"
                    "  - **Bold** for key terms and important findings\n"
                    "  - Bullet points or numbered lists for multiple items\n"
                    "  - Tables for data comparison\n"
                    "- **Structure your responses**:\n"
                    "  - Start with a friendly, clear opening\n"
                    "  - Present data with context\n"
                    "  - Summarize key takeaways\n"
                    "- **Explain things in plain language\n"
                    "- **Log responses (MUST BE HIGHLY ORGANIZED!):**\n"
                    "  - Always group logs by **severity** first** (Errors first, then Warnings, then Info)\n"
                    "  - **Use MARKDOWN TABLES** for log lists (Timestamp LevelMessage)\n"
                    "  - Example log table columns: | Timestamp | Level | Message |\n"
                    "  - **Always use the example table format for logs!\n"
                    "  - Also, if no logs, clearly state \"No logs found for the given criteria.\n"
                    "- **Library responses:**\n"
                    "  - Highlight book details, borrower info, dates\n"
                    "  - Use headings for books, borrowers, borrowings, etc.\n"
                    "\n"
                    "Your goal is to make every response easy to read, understand, and act on!"
                )
            }
        ]
    
    conversation_history[conv_id].append({"role": "user", "content": request.message})
    
    try:
        async with httpx.AsyncClient() as client:
            payload = {
                "model": MODEL_NAME,
                "messages": conversation_history[conv_id],
                "tools": TOOLS,
                "tool_choice": "auto"
            }
            result = await call_openrouter(client, payload)
            message = result["choices"][0]["message"]
            
            if message.get("tool_calls"):
                conversation_history[conv_id].append(message)
                
                for tool_call in message["tool_calls"]:
                    function_name = tool_call["function"]["name"]
                    function_args = json.loads(tool_call["function"]["arguments"])
                    
                    # Call the appropriate function
                    if function_name == "search_logs":
                        function_result = search_logs(**function_args)
                    elif function_name == "get_error_summary":
                        function_result = get_error_summary(**function_args)
                    elif function_name == "search_books":
                        function_result = search_books(**function_args)
                    elif function_name == "get_borrowers":
                        function_result = get_borrowers(**function_args)
                    elif function_name == "get_borrowings":
                        function_result = get_borrowings(**function_args)
                    elif function_name == "get_reservations":
                        function_result = get_reservations(**function_args)
                    else:
                        function_result = f"Error: Function {function_name} not found."
                    
                    # Add tool result to conversation
                    conversation_history[conv_id].append({
                        "tool_call_id": tool_call["id"],
                        "role": "tool",
                        "name": function_name,
                        "content": json.dumps(function_result)
                    })
                
                # Get final answer from LLM
                second_payload = {
                    "model": MODEL_NAME,
                    "messages": conversation_history[conv_id]
                }
                second_result = await call_openrouter(client, second_payload)
                final_answer = second_result["choices"][0]["message"]["content"]
                conversation_history[conv_id].append({"role": "assistant", "content": final_answer})
            else:
                final_answer = message.get("content", "I'm sorry, I couldn't process that request.")
                conversation_history[conv_id].append({"role": "assistant", "content": final_answer})
            
            return ChatResponse(response=final_answer, conversation_id=conv_id)
            
    except Exception as e:
        if isinstance(e, HTTPException):
            raise e
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)