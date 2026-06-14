import httpx
import sys
import json

def chat():
    url = "http://127.0.0.1:8000/chat"
    conversation_id = None
    
    print("--- Log Monitoring Assistant CLI ---")
    print("Type 'exit' or 'quit' to stop.")
    
    while True:
        try:
            user_input = input("\nYou: ")
            if user_input.lower() in ["exit", "quit"]:
                break
            
            payload = {"message": user_input}
            if conversation_id:
                payload["conversation_id"] = conversation_id
            
            response = httpx.post(url, json=payload, timeout=120.0)
            
            if response.status_code == 200:
                data = response.json()
                conversation_id = data.get("conversation_id")
                print(f"\nAssistant: {data.get('response')}")
            else:
                print(f"\nError: {response.status_code} - {response.text}")
                
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"\nConnection Error: {e}")
            print("Make sure the FastAPI server is running (uvicorn main:app --reload)")
            break

if __name__ == "__main__":
    chat()
