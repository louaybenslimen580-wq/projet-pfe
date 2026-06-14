import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  message: string;
  conversationId?: string;
}

export interface ChatResponse {
  response: string;
  conversationId: string;
}

@Injectable({
  providedIn: 'root'
})
export class AiChatbotService {
  private aiApiUrl = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) { }

  sendMessage(request: ChatRequest): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(`${this.aiApiUrl}/chat`, request);
  }

  checkHealth(): Observable<any> {
    return this.http.get(`${this.aiApiUrl}/health`);
  }
}
