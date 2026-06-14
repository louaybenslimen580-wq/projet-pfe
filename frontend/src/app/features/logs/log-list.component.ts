import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CardComponent } from '../../shared/reusable-components/card.component';
import { ButtonComponent } from '../../shared/reusable-components/button.component';
import { ModalComponent } from '../../shared/reusable-components/modal.component';
import { InputComponent } from '../../shared/reusable-components/input.component';
import { SelectComponent } from '../../shared/reusable-components/select.component';
import { Log, LogAssignment } from '../../core/services/log.service';
import { User } from '../../core/models';
import { LogService } from '../../core/services/log.service';
import { UserService } from '../user/user.service';
import { AuthService } from '../../core/services/auth.service';
import { SkeletonComponent } from '../../shared/reusable-components/skeleton.component';
import { finalize } from 'rxjs';

interface LogWithDetails extends Log {
  appName?: string;
  userName?: string;
}

@Component({
  selector: 'app-log-list',
  standalone: true,
  imports: [CommonModule, DatePipe, CardComponent, ButtonComponent, ModalComponent, InputComponent, SelectComponent, SkeletonComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Logs</h1>
          <p class="text-slate-500 dark:text-slate-400">View and manage all logs</p>
        </div>
      </div>

      <!-- Filters -->
      <app-card class="py-4">
        <div class="flex flex-col md:flex-row gap-4 items-end">
          <div class="flex-1">
            <app-input 
              label="Search Logs" 
              (input)="onSearch($event)"
            ></app-input>
          </div>
          <app-select 
            label="Log Level" 
            (change)="onLevelFilterChange($event)"
            [options]="levelOptions"
          ></app-select>
          @if (isAdminOrManager()) {
            <app-select 
              label="Assigned To" 
              (change)="onAssignedToFilterChange($event)"
              [options]="filterUserOptions()"
            ></app-select>
          }
          <app-button variant="secondary" (onClick)="resetFilters()">Reset Filters</app-button>
        </div>
      </app-card>

      <!-- Log List -->
      @if (loading()) {
        <div class="space-y-4">
          @for (i of [1,2,3,4,5]; track i) {
            <app-card>
              <div class="p-4 space-y-3">
                <app-skeleton height="1.25rem" width="50%"></app-skeleton>
                <app-skeleton height="1rem" width="100%"></app-skeleton>
                <app-skeleton height="0.75rem" width="30%"></app-skeleton>
              </div>
            </app-card>
          }
        </div>
      } @else {
        <div class="space-y-4">
          @for (log of filteredLogs(); track log.id) {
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
                      {{ log.appName || 'Unknown App' }}
                    </span>
                  </div>
                  <div class="flex gap-2">
                    @if (isAdminOrManager()) {
                      <app-button variant="ghost" size="sm" (onClick)="openAssignModal(log)">
                        <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                        </svg>
                        Assign
                      </app-button>
                    }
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
                    User: {{ log.userName || 'Unknown' }}
                  </div>
                  @if (log.assignments && log.assignments.length > 0) {
                    <div class="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                      </svg>
                      <span>Assigned to:</span>
                      @for (assignment of log.assignments; track assignment.id) {
                        <span [ngClass]="getRoleColor(assignment.assignedToRoleName)" class="font-medium">
                          {{ assignment.assignedToUsername }}
                        </span>
                      }
                    </div>
                  }
                </div>
              </div>
            </app-card>
          } @empty {
            <app-card class="text-center py-12">
              <p class="text-slate-500 dark:text-slate-400">No logs found matching your filters.</p>
            </app-card>
          }
        </div>
      }

      <!-- Assign Modal -->
      <app-modal [isOpen]="isAssignModalOpen" [title]="'Assign Log'" (onToggle)="isAssignModalOpen = $event">
        <form class="space-y-6">
          <app-select 
            label="Assign to User" 
            [options]="assignUserOptions()"
            (change)="onSelectAssignUser($event)"
          ></app-select>
          <div class="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <app-button variant="secondary" (onClick)="isAssignModalOpen = false">Cancel</app-button>
            <app-button (onClick)="assignLog()" [disabled]="!selectedUserId">Assign</app-button>
          </div>
        </form>
      </app-modal>
    </div>
  `
})
export class LogListComponent implements OnInit {
  private logService = inject(LogService);
  private userService = inject(UserService);
  private authService = inject(AuthService);

  logs = signal<LogWithDetails[]>([]);
  allUsers = signal<User[]>([]);
  loading = signal(true);
  searchQuery = signal('');
  levelFilter = signal('');
  assignedToFilter = signal('');
  isAssignModalOpen = false;
  selectedLogId: string | null = null;
  selectedUserId: string = '';

  levelOptions = [
    { label: 'All Levels', value: '' },
    { label: 'Error', value: 'Error' },
    { label: 'Warning', value: 'Warning' },
    { label: 'Info', value: 'Info' }
  ];

  filterUserOptions = computed(() => 
    [
      { label: 'All Users', value: '' },
      ...this.allUsers().map(u => ({ label: u.username, value: u.id }))
    ]
  );

  assignUserOptions = computed(() => 
    this.allUsers().map(u => ({ label: u.username, value: u.id }))
  );

  isAdminOrManager = computed(() => {
    const role = (this.authService.currentUser() as User | null)?.roleName;
    return role === 'Admin' || role === 'Manager';
  });

  filteredLogs = computed(() => {
    let result = this.logs();

    if (this.searchQuery()) {
      const query = this.searchQuery().toLowerCase();
      result = result.filter(l => 
        l.message.toLowerCase().includes(query) ||
        (l.appName?.toLowerCase().includes(query) || false) ||
        (l.userName?.toLowerCase().includes(query) || false)
      );
    }

    if (this.levelFilter()) {
      result = result.filter(l => l.level === this.levelFilter());
    }

    if (this.assignedToFilter()) {
      result = result.filter(l => 
        l.assignments?.some(a => a.assignedToUserId === this.assignedToFilter())
      );
    }

    return result;
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    this.logService.getList()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (logs: any) => {
          this.logs.set(logs);
        },
        error: () => {}
      });

    if (this.isAdminOrManager()) {
      this.userService.getList().subscribe({
        next: (users) => {
          this.allUsers.set(users);
        }
      });
    }
  }

  onSearch(event: Event) {
    this.searchQuery.set((event.target as HTMLInputElement).value.toLowerCase());
  }

  onLevelFilterChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.levelFilter.set(value);
  }

  onAssignedToFilterChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.assignedToFilter.set(value);
  }

  onSelectAssignUser(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedUserId = value;
  }

  resetFilters() {
    this.searchQuery.set('');
    this.levelFilter.set('');
    this.assignedToFilter.set('');
  }

  openAssignModal(log: Log) {
    this.selectedLogId = log.id;
    this.selectedUserId = '';
    this.isAssignModalOpen = true;
  }

  assignLog() {
    if (!this.selectedLogId || !this.selectedUserId) return;
    this.logService.assign(this.selectedLogId, this.selectedUserId).subscribe({
      next: () => {
        this.loadData();
        this.isAssignModalOpen = false;
      }
    });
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

  getRoleColor(roleName: string): string {
    switch (roleName) {
      case 'Admin':
        return 'text-purple-600 dark:text-purple-400';
      case 'Manager':
        return 'text-orange-600 dark:text-orange-400';
      case 'User':
        return 'text-green-600 dark:text-green-400';
      default:
        return 'text-slate-600 dark:text-slate-400';
    }
  }
}
