# Full Stack Application Suite: Library + Log Monitoring Platform

A complete multi-application system with a **Library Management API**, a **Log Monitoring Platform**, an **AI Assistant**, an **Error Generator** app, and an Angular front end.

---

## 📋 Table of Contents
1. [Project Architecture](#-project-architecture)
2. [Tech Stack](#-tech-stack)
3. [Databases & ER Diagrams](#-databases--er-diagrams)
4. [API Endpoints](#-api-endpoints)
5. [Setup & Installation](#-setup--installation)
6. [Services & Ports](#-services--ports)
7. [Key Features](#-key-features)

---

## 📁 Project Architecture
```
.
├── API b/                          # Library Management API
│   ├── Controllers/                # API Controllers
│   ├── Data/                       # EF Core DbContext & Repositories
│   ├── Domain/                     # Models, Commands, Queries, Handlers (CQRS)
│   ├── Infra/                      # Infrastructure layer
│   ├── MonitoringPlatform/         # Log Monitoring Platform (modular)
│   │   ├── src/MonitoringPlatform.API
│   │   ├── src/MonitoringPlatform.Domain
│   │   └── src/MonitoringPlatform.Infrastructure
│   └── Program.cs
├── ErrorGeneratorAPI/              # Test Log Generator API
│   ├── Controllers/
│   ├── Data/
│   ├── Models/
│   └── Program.cs
├── AI_chatbot/                     # FastAPI AI Assistant
│   ├── main.py
│   └── requirements.txt
└── frontend/                       # Angular Frontend
    └── src/
        ├── app/
        │   ├── core/
        │   ├── features/
        │   └── shared/
        └── environments/
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Angular 21.2.0
- **Styling**: Tailwind CSS 3.4.19
- **Icons**: Lucide Angular
- **Charts**: Chart.js 4.5.1
- **Markdown**: Marked 18.0.5
- **Animations**: GSAP

### Backend APIs
- **Runtime**: .NET 10
- **ORM**: Entity Framework Core 10.x
- **CQRS**: MediatR 14.1.0
- **Swagger**: Swashbuckle.AspNetCore
- **Database**: SQL Server

### AI Chatbot
- **Framework**: FastAPI
- **Database**: SQLAlchemy (for SQL Server)
- **AI Model**: OpenRouter API (LLM with function calling)
- **Dependencies**: httpx, python-dotenv, pydantic, uvicorn

---

## 🗄️ Databases & ER Diagrams

### 1. dbMonitoringPlatform - Log Monitoring Platform
This database stores logs, users, roles, applications, notifications, and log assignments.

#### Key Entities
| Entity | Description |
|--------|-------------|
| **Role** | User roles (e.g., Admin, User) |
| **User** | Platform users with username, email, password hash, and role |
| **App** | Monitored applications (name, description, URL, active status, last seen) |
| **Log** | Log entries (message, level, timestamp, AppId, UserId) |
| **Notification** | Notifications linked to logs and users |
| **LogAssignment** | Log assignments to users (who assigned it to whom) |

#### Relationships
```
Role (1) ───< (*) User
User (1) ───< (*) Log
User (1) ───< (*) Notification
User (1) ───< (*) LogAssignment (as AssignedToUser or AssignedByUser)
App (1) ───< (*) Log
Log (1) ───< (*) Notification
Log (1) ───< (*) LogAssignment
```

### 2. LibraryDb - Library Management System
This database manages books, borrowers, borrowings, and reservations.

#### Key Entities
| Entity | Description |
|--------|-------------|
| **Book** | Book details: Id, Nom (title), ISBN, Auteur, DateEdition, Categorie, Available (bool) |
| **Borrower** | Person who borrows/reserves books (Id, Name, Email) |
| **Borrowing** | Tracks book borrows: BookId, BorrowerId, BorrowedAt, ReturnedAt |
| **Reservation** | Tracks book reservations: Id, DateReservation, BookId, BorrowerId |

#### Relationships
```
Book (1) ───< (*) Borrowing
Book (1) ───< (*) Reservation
Borrower (1) ───< (*) Borrowing
Borrower (1) ───< (*) Reservation
```

### 3. ErrorGeneratorDb - Error Generator Local Log Storage
This database temporarily stores logs before sending them to dbMonitoringPlatform.

#### Key Entity
| Entity | Description |
|--------|-------------|
| **LogEntry** | Id, Message, Level, Timestamp, AppId, UserId, IsSentToMonitoring |

---

## 🚀 Services & Ports

All services should be running simultaneously for full functionality:

| Service | Port | URL | Purpose |
|---------|------|-----|---------|
| Frontend (Angular) | 4200 | http://localhost:4200 | Main UI for all modules |
| Monitoring Platform API | 5000 | http://localhost:5000/swagger | Log monitoring API |
| Library API | 5020 | http://localhost:5020/swagger | Library management API |
| Error Generator API | 5030 | http://localhost:5030 | Test log generator UI/API |
| AI Chatbot (FastAPI) | 8000 | http://localhost:8000/docs | AI assistant for queries |

---

## 📡 API Endpoints

### Monitoring Platform API (Port 5000)
- **Auth**: /api/Auth/login
- **App**: /api/App (CRUD for applications)
- **Log**: /api/Log (CRUD for logs + send logs from other apps)
- **Dashboard**: /api/Dashboard (stats)
- **Role**: /api/Role (role management)
- **User**: /api/User (user management)

### Library API (Port 5020)
- **Books**: /api/Books (CRUD)
- **Borrowers**: /api/Borrowers (CRUD)
- **Borrowings**: /api/Borrowings (CRUD)
- **Reservations**: /api/Reservations (CRUD)

### Error Generator API (Port 5030)
- **POST /api/LogGenerator/generate-error**: Generates and sends a random error log
- **POST /api/LogGenerator/generate-warning**: Generates and sends a random warning log
- **GET /index.html**: Simple UI to trigger log generation

### AI Chatbot API (Port 8000)
- **GET /health**: Health check
- **GET /test-db**: Verify database connections
- **POST /chat**: Main chat endpoint with function calling

---

## 📦 Setup & Installation

### Prerequisites
1. **SQL Server**: Make sure SQL Server is installed and running (server name: `.\\VE_SERVER` by default, configurable)
2. **.NET 10 SDK**: For backend APIs
3. **Node.js & npm**: For Angular frontend
4. **Python 3.10+**: For AI chatbot
5. **OpenRouter API Key**: For AI chatbot (create one at openrouter.ai)

### 1. Setup Databases
The apps use **EF Core** to auto-create databases:
- `dbMonitoringPlatform`: Created by Monitoring Platform API
- `LibraryDb`: Created by Library API
- `ErrorGeneratorDb`: Created by Error Generator API

### 2. Configure AI Chatbot
Create a `.env` file in `AI_chatbot/`:
```ini
OPENROUTER_API_KEY=your_openrouter_api_key_here
MODEL_NAME=openrouter/meta-llama/llama-3.1-8b-instruct:free
DB_SERVER=.\\VE_SERVER
DB_USER=
DB_PASSWORD=
MONITORING_DB_NAME=dbMonitoringPlatform
LIBRARY_DB_NAME=LibraryDb
```

### 3. Run Services
```bash
# Terminal 1: Frontend
cd frontend
npm install
npm start

# Terminal 2: Monitoring Platform API
cd "API b/MonitoringPlatform/src/MonitoringPlatform.API"
dotnet run --urls "http://localhost:5000"

# Terminal 3: Library API
cd "API b"
dotnet run --urls "http://localhost:5020"

# Terminal 4: Error Generator API
cd ErrorGeneratorAPI/ErrorGenerator.API
dotnet run --urls "http://localhost:5030"

# Terminal 5: AI Chatbot
cd AI_chatbot
pip install -r requirements.txt
python main.py
```

### 4. Default Login Credentials for Frontend
- Username: `admin`
- Password: `admin123`

---

## ✨ Key Features

### Frontend
- **Login/Logout** with JWT authentication
- **Dashboard**: Log statistics with charts
- **Applications**: Register/manage monitored apps (get AppId for Error Generator)
- **Logs**: View/search logs, assign logs to users
- **My Assigned Logs**: View logs assigned to you
- **Users/Roles**: User and role management
- **AI Chatbot**: Ask questions about logs or library data in natural language

### Log Monitoring Platform
- Log ingestion from external apps (via API)
- Log levels: Error, Warning, Info
- Log assignment to users
- Notifications
- Real-time (SignalR ready)
- Dashboard with stats

### Library Management
- Book catalog (CRUD)
- Borrower management
- Book borrowing/returning
- Book reservations
- EF Core with CQRS (MediatR)

### Error Generator App
- Generates realistic test logs
- Saves logs to local database first
- Sends logs to Monitoring Platform API
- Simple UI for triggering log generation
- Pre-loaded error/warning message templates

### AI Chatbot
- Function calling to query both databases
- Natural language questions about logs and library data
- Log search with time windows (e.g., "Show errors in last 24h")
- Book, borrower, borrowing, reservation queries
- Conversational memory (conversation_id)
- Markdown responses with tables

---

## 📝 Notes
- All APIs use **Swagger UI** (visit /swagger or /docs for docs)
- Frontend uses **Tailwind CSS** for styling
- AI chatbot uses **OpenRouter** as LLM provider (you can change MODEL_NAME in .env)
- Error Generator needs valid AppId and UserId in `appsettings.json` (see Monitoring Platform's App list for AppId, admin UserId is: `9a0b374b-4a75-401b-bbd2-39764477c0fb`)
