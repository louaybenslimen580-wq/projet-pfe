import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CardComponent } from '../../shared/reusable-components/card.component';
import { Log, LogService } from '../../core/services/log.service';
import { SkeletonComponent } from '../../shared/reusable-components/skeleton.component';
import { finalize } from 'rxjs';

interface LogWithDetails extends Log {
  appName?: string;
  userName?: string;
}

@Component({
  selector: 'app-my-assigned-logs',
  standalone: true,
  imports: [CommonModule, DatePipe, CardComponent, SkeletonComponent],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">My Assigned Logs</h1>
        <p class="text-slate-500 dark:text-slate-400">View logs assigned to you</p>
      </div>

      <div class="space-y-4">
        @if (loading()) {
          @for (i of [1,2,3,4,5]; track i) {
            <app-card>
              <div class="p-4 space-y-3">
                <app-skeleton height="1.25rem" width="50%"></app-skeleton>
                <app-skeleton height="1rem" width="100%"></app-skeleton>
                <app-skeleton height="0.75rem" width="30%"></app-skeleton>
              </div>
            </app-card>
          }
        } @else {
          @for (log of logs(); track log.id) {
            <app-card>
              <div class="p-4 space-y-3">
                <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <span [class]="getLevelBadgeClass(log.level)">
                      {{ log.level }}
                    </span>
                    <span class="text-sm text-slate-500 dark:text-slate-400">
                      {{ log.timestamp | date:'medium' }}
                    </span>
                    <span class="text-sm text-slate-600 dark:text-slate-300 font-medium">
                      {{ getAppName(log) }}
                    </span>
                  </div>
                </div>
                <p class="text-slate-700 dark:text-slate-200">
                  {{ log.message }}
                </p>
                <div class="flex flex-wrap gap-3 text-sm">
                  <div class="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                    User: {{ getUserName(log) }}
                  </div>
                  @if (log.assignments && log.assignments.length > 0) {
                    <div class="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                      </svg>
                      Assigned at: {{ log.assignments[log.assignments.length - 1].assignedAt | date:'medium' }}
                    </div>
                  }
                </div>
              </div>
            </app-card>
          } @empty {
            <app-card class="text-center py-12">
              <p class="text-slate-500 dark:text-slate-400">No logs assigned to you</p>
            </app-card>
          }
        }
      </div>
    </div>
  `
})
export class MyAssignedLogsComponent implements OnInit {
  private logService = inject(LogService);

  logs = signal<LogWithDetails[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    this.logService.getMyAssignedLogs()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (logs: any) => {
          this.logs.set(logs);
        }
      });
  }

  getAppName(log: Log): string {
    return (log as any).appName || 'Unknown App';
  }

  getUserName(log: Log): string {
    return (log as any).userName || 'Unknown';
  }

  getLevelBadgeClass(level: string): string {
    switch (level) {
      case 'Error':
        return 'px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'Warning':
        return 'px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Info':
        return 'px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  }
}
