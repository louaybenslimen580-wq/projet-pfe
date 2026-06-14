import { Component, ElementRef, inject, OnInit, ViewChild, SecurityContext } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { AiChatbotService, ChatMessage, ChatRequest, ChatResponse } from '../../core/services/ai-chatbot.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models';
import { finalize } from 'rxjs';
import { marked } from 'marked';

@Component({
  selector: 'app-ai-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col h-[calc(100vh-8rem)] max-w-5xl mx-auto">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">AI Assistant</h1>
          <p class="text-slate-500 dark:text-slate-400">Ask questions about logs, books, borrowers, and more!</p>
        </div>
        @if (isHealthy) {
          <span class="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium dark:bg-green-900/30 dark:text-green-400">
            Connected
          </span>
        } @else {
          <span class="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium dark:bg-red-900/30 dark:text-red-400">
            Disconnected
          </span>
        }
      </div>

      <!-- Chat History -->
      <div class="flex-1 overflow-y-auto space-y-6 pb-24" #chatContainer>
        @for (msg of messages; track $index) {
          <div class="flex gap-4 w-full">
            @if (msg.role === 'user') {
              <div class="ml-auto flex items-start gap-3 max-w-[80%]">
                <div class="bg-slate-100 dark:bg-slate-800 px-5 py-3 rounded-2xl rounded-tr-sm">
                  <p class="text-slate-900 dark:text-white">{{ msg.content }}</p>
                </div>
                <div class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {{ authService.currentUser()?.username?.charAt(0)?.toUpperCase() || 'U' }}
                </div>
              </div>
            } @else {
              <div class="flex items-start gap-3 max-w-[80%]">
                <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
                  </svg>
                </div>
                <div class="prose prose-slate dark:prose-invert prose-headings:font-semibold prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:bg-slate-100 dark:prose-code:bg-slate-800 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-pre:bg-slate-100 dark:prose-pre:bg-slate-800 prose-table:w-full prose-table:border-collapse prose-th:bg-slate-100 dark:prose-th:bg-slate-800 prose-th:p-3 prose-th:text-left prose-th:font-semibold prose-th:border-b prose-th:border-slate-200 dark:prose-th:border-slate-700 prose-td:p-3 prose-td:border-b prose-td:border-slate-200 dark:prose-td:border-slate-700">
                  <div class="bg-white dark:bg-slate-900 px-6 py-5 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800">
                    <div [innerHTML]="renderMarkdown(msg.content)" class="text-slate-700 dark:text-slate-300"></div>
                  </div>
                </div>
              </div>
            }
          </div>
        }
        @if (isLoading) {
          <div class="flex items-start gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold flex-shrink-0">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path>
              </svg>
            </div>
            <div class="bg-white dark:bg-slate-900 px-5 py-4 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800">
              <div class="flex gap-2">
                <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0.15s"></span>
                <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style="animation-delay: 0.3s"></span>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Input Area -->
      <div class="fixed bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-3xl px-4">
        <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-3">
          <div class="flex gap-2">
            <textarea
              class="flex-1 px-4 py-3 resize-none bg-transparent border-0 focus:ring-0 focus:outline-none text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
              [placeholder]="'Ask a question...'"
              (keydown.enter)="handleKeydown($any($event))"
              [(ngModel)]="inputMessage"
              [disabled]="isLoading"
              rows="1"
            ></textarea>
            <button
              (click)="sendMessage()"
              [disabled]="!inputMessage.trim() || isLoading"
              class="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center hover:from-purple-600 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AiChatbotComponent implements OnInit {
  private aiChatbotService = inject(AiChatbotService);
  authService = inject(AuthService);
  private sanitizer = inject(DomSanitizer);

  @ViewChild('chatContainer') chatContainer!: ElementRef;

  messages: ChatMessage[] = [];
  conversationId: string | null = null;
  inputMessage = '';
  isLoading = false;
  isHealthy = false;
  isAdminOrManager = false;

  ngOnInit(): void {
    const user = this.authService.currentUser() as User | null;
    this.isAdminOrManager = user?.roleName === 'Admin' || user?.roleName === 'Manager';

    this.checkHealth();
  }

  checkHealth() {
    this.aiChatbotService.checkHealth().subscribe({
      next: () => { this.isHealthy = true; },
      error: () => { this.isHealthy = false; }
    });
  }

  renderMarkdown(content: string) {
    const html = marked.parse(content, { async: false }) as string;
    return this.sanitizer.sanitize(SecurityContext.HTML, html);
  }

  handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  sendMessage() {
    if (!this.inputMessage.trim() || this.isLoading) return;

    const userMessage = this.inputMessage;
    this.messages.push({ role: 'user', content: userMessage });
    this.inputMessage = '';
    this.isLoading = true;

    this.scrollToBottom();

    const request: ChatRequest = {
      message: userMessage,
      conversationId: this.conversationId || undefined
    };

    this.aiChatbotService.sendMessage(request)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (response: ChatResponse) => {
          this.conversationId = response.conversationId;
          this.messages.push({ role: 'assistant', content: response.response });
          this.scrollToBottom();
        },
        error: (err) => {
          this.messages.push({
            role: 'assistant',
            content: 'Sorry, I encountered an error. Please try again later.'
          });
          console.error('Chat error:', err);
          this.scrollToBottom();
        }
      });
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      try {
        this.chatContainer.nativeElement.scrollTop = this.chatContainer.nativeElement.scrollHeight;
      } catch (err) { }
    }, 100);
  }
}
