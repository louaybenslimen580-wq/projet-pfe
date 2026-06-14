import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardComponent } from '../../shared/reusable-components/card.component';
import { DashboardService, DashboardStats } from '../../core/services/dashboard.service';
import { SkeletonComponent } from '../../shared/reusable-components/skeleton.component';
import { AuthService } from '../../core/services/auth.service';
import { LogService, Log } from '../../core/services/log.service';
import { UserService } from '../user/user.service';
import { User } from '../../core/models';
import { ModalComponent } from '../../shared/reusable-components/modal.component';
import { ButtonComponent } from '../../shared/reusable-components/button.component';
import { InputComponent } from '../../shared/reusable-components/input.component';
import { SelectComponent } from '../../shared/reusable-components/select.component';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardComponent,
    SkeletonComponent,
    ModalComponent,
    ButtonComponent,
    InputComponent,
    SelectComponent,
    ReactiveFormsModule
  ],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p class="text-sm text-slate-500 dark:text-slate-400">Welcome back,</p>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">{{ authService.currentUser()?.username }} 👋</h1>
        </div>
        <div class="flex items-center gap-3">
          <app-button variant="ghost" (onClick)="loadStats()">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            Refresh
          </app-button>
        </div>
      </div>
      
      @if (stats()) {
        <!-- Stats Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <app-card class="overflow-hidden relative group">
            <div class="absolute top-0 right-0 -mt-6 -mr-6 w-24 h-24 bg-gradient-to-br from-primary-500/20 to-primary-600/10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-4">
                <div class="p-3 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path>
                  </svg>
                </div>
                <span class="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full dark:bg-green-900/20 dark:text-green-400">+12%</span>
              </div>
              <p class="text-sm text-slate-500 dark:text-slate-400 mb-1">Active Apps</p>
              <p class="text-3xl font-bold text-slate-900 dark:text-white">{{ stats()?.activeApps?.value || 0 }}</p>
            </div>
          </app-card>

          <app-card class="overflow-hidden relative group">
            <div class="absolute top-0 right-0 -mt-6 -mr-6 w-24 h-24 bg-gradient-to-br from-blue-500/20 to-blue-600/10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-4">
                <div class="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                </div>
                <span class="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded-full dark:bg-amber-900/20 dark:text-amber-400">+8%</span>
              </div>
              <p class="text-sm text-slate-500 dark:text-slate-400 mb-1">Total Logs</p>
              <p class="text-3xl font-bold text-slate-900 dark:text-white">{{ stats()?.totalLogs?.value || 0 }}</p>
            </div>
          </app-card>

          <app-card class="overflow-hidden relative group">
            <div class="absolute top-0 right-0 -mt-6 -mr-6 w-24 h-24 bg-gradient-to-br from-red-500/20 to-red-600/10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-4">
                <div class="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <span class="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full dark:bg-green-900/20 dark:text-green-400">-3%</span>
              </div>
              <p class="text-sm text-slate-500 dark:text-slate-400 mb-1">Error Rate</p>
              <p class="text-3xl font-bold text-slate-900 dark:text-white">{{ stats()?.errorRate?.value || '0%' }}</p>
            </div>
          </app-card>

          <app-card class="overflow-hidden relative group">
            <div class="absolute top-0 right-0 -mt-6 -mr-6 w-24 h-24 bg-gradient-to-br from-green-500/20 to-green-600/10 rounded-full blur-2xl group-hover:scale-110 transition-transform duration-500"></div>
            <div class="relative">
              <div class="flex items-center justify-between mb-4">
                <div class="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <span class="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full dark:bg-green-900/20 dark:text-green-400">+2%</span>
              </div>
              <p class="text-sm text-slate-500 dark:text-slate-400 mb-1">Avg Uptime</p>
              <p class="text-3xl font-bold text-slate-900 dark:text-white">{{ stats()?.avgUptime?.value || '99%' }}</p>
            </div>
          </app-card>
        </div>

        <!-- Main Content Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Logs Section -->
          <div class="lg:col-span-2">
            <app-card title="Recent Activity" class="h-full">
              <div class="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                @if (stats()?.recentLogs?.length === 0) {
                  <div class="flex flex-col items-center justify-center py-12 text-center">
                    <div class="w-16 h-16 mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                      </svg>
                    </div>
                    <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-1">No recent activity</h3>
                    <p class="text-slate-500 dark:text-slate-400">Logs and events will appear here</p>
                  </div>
                } @else {
                  @for (log of stats()?.recentLogs; track log.id) {
                    <div class="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                      <div class="shrink-0">
                        <div [class]="'w-10 h-10 rounded-full flex items-center justify-center ' + 
                          (log.level === 'Error' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 
                           log.level === 'Warning' ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' : 
                           'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400')">
                          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            @if (log.level === 'Error') {
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            } @else if (log.level === 'Warning') {
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                            } @else {
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            }
                          </svg>
                        </div>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="flex items-start justify-between gap-2">
                          <div class="flex-1">
                            <p class="font-semibold text-slate-900 dark:text-white">{{ log.message }}</p>
                            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">{{ log.appName }}</p>
                          </div>
                          <div class="flex items-center gap-2 shrink-0">
                            <span class="text-xs text-slate-400">{{ log.time }}</span>
                            @if (isAdmin() || isManager()) {
                              <div class="flex items-center gap-1">
                                <button (click)="openAssignModal(log)" title="Assign" class="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors">
                                  <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
                                  </svg>
                                </button>
                                @if (isAdmin()) {
                                  <button (click)="openEditModal(log)" title="Edit" class="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors">
                                    <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                    </svg>
                                  </button>
                                }
                              </div>
                            }
                          </div>
                        </div>
                        <div class="flex items-center gap-3 mt-2">
                          <span [class]="'text-xs font-semibold px-2 py-0.5 rounded-full ' + 
                            (log.level === 'Error' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 
                             log.level === 'Warning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 
                             'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400')">
                            {{ log.level }}
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                }
              </div>
            </app-card>
          </div>

          <!-- Quick Actions -->
          <div class="space-y-6">
            <app-card title="Quick Actions">
              <div class="space-y-3">
                <button [routerLink]="['/entities/applications']" class="w-full flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  <div class="flex items-center gap-3">
                    <div class="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                      <svg class="w-5 h-5 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path>
                      </svg>
                    </div>
                    <span class="font-medium text-slate-900 dark:text-white">Manage Applications</span>
                  </div>
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </button>

                @if (isAdmin() || isManager()) {
                  <button [routerLink]="['/user']" class="w-full flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    <div class="flex items-center gap-3">
                      <div class="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <svg class="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                        </svg>
                      </div>
                      <span class="font-medium text-slate-900 dark:text-white">Manage Users</span>
                    </div>
                    <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </button>
                }
              </div>
            </app-card>
          </div>
        </div>
      } @else {
        <!-- Loading State -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (i of [1,2,3,4]; track i) {
            <app-card>
              <div class="flex items-center justify-between mb-4">
                <app-skeleton height="3rem" width="3rem" rounded="rounded-xl"></app-skeleton>
                <app-skeleton height="1.5rem" width="4rem" rounded="rounded-full"></app-skeleton>
              </div>
              <app-skeleton height="1rem" width="8rem" class="mb-1"></app-skeleton>
              <app-skeleton height="2.5rem" width="6rem"></app-skeleton>
            </app-card>
          }
        </div>
      }
    </div>

    <!-- Edit Log Modal -->
    <app-modal [isOpen]="isEditModalOpen" title="Edit Log" (onToggle)="isEditModalOpen = $event">
      <form [formGroup]="editForm" class="space-y-4">
        <app-input label="Message" formControlName="message"></app-input>
        <app-select 
          label="Level" 
          formControlName="level" 
          [options]="[
            {label: 'Info', value: 'Info'},
            {label: 'Warning', value: 'Warning'},
            {label: 'Error', value: 'Error'}
          ]"
        ></app-select>
        <div class="flex justify-end gap-3 mt-6">
          <app-button variant="ghost" (onClick)="isEditModalOpen = false">Cancel</app-button>
          <app-button (onClick)="updateLog()">Update Log</app-button>
        </div>
      </form>
    </app-modal>

    <!-- Assign Log Modal -->
    <app-modal [isOpen]="isAssignModalOpen" title="Assign Log to User/Manager" (onToggle)="isAssignModalOpen = $event">
      <form [formGroup]="assignForm" class="space-y-4">
        <p class="text-sm text-slate-500 mb-4">Select a user or manager to assign this log to. They will receive a notification.</p>
        <app-select 
          label="Select User" 
          formControlName="userId" 
          [options]="userOptions()"
          placeholder="Choose a user..."
        ></app-select>
        <div class="flex justify-end gap-3 mt-6">
          <app-button variant="ghost" (onClick)="isAssignModalOpen = false">Cancel</app-button>
          <app-button (onClick)="assignLog()">Assign Log</app-button>
        </div>
      </form>
    </app-modal>
  `
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  authService = inject(AuthService);
  private logService = inject(LogService);
  private userService = inject(UserService);
  private fb = inject(FormBuilder);
  
  stats = signal<DashboardStats | null>(null);
  users = signal<User[]>([]);
  
  isAdmin = computed(() => (this.authService.currentUser() as User | null)?.roleName === 'Admin');
  isManager = computed(() => (this.authService.currentUser() as User | null)?.roleName === 'Manager');
  userOptions = computed(() => this.users().map(u => ({ label: u.username, value: u.id })));

  isEditModalOpen = false;
  isAssignModalOpen = false;
  selectedLogId: string | null = null;

  editForm = this.fb.group({
    message: ['', Validators.required],
    level: ['', Validators.required]
  });

  assignForm = this.fb.group({
    userId: ['', Validators.required]
  });

  ngOnInit() {
    this.loadStats();
    if (this.isAdmin() || this.isManager()) {
      this.loadUsers();
    }
  }

  loadStats() {
    this.dashboardService.getStats().subscribe(stats => {
      this.stats.set(stats);
    });
  }

  loadUsers() {
    this.userService.getList().subscribe(users => {
      this.users.set(users);
    });
  }

  openEditModal(log: any) {
    this.selectedLogId = log.id;
    this.editForm.patchValue({
      message: log.message,
      level: log.level
    });
    this.isEditModalOpen = true;
  }

  updateLog() {
    if (this.editForm.invalid || !this.selectedLogId) return;

    const updatedLog = {
      ...this.editForm.value,
      id: this.selectedLogId
    } as Log;

    this.logService.update(this.selectedLogId, updatedLog).subscribe({
      next: () => {
        this.isEditModalOpen = false;
        this.loadStats();
      },
      error: () => {}
    });
  }

  deleteLog(id: string) {
    if (confirm('Are you sure you want to delete this log?')) {
      this.logService.delete(id).subscribe({
        next: () => {
          this.loadStats();
        },
        error: () => {}
      });
    }
  }

  openAssignModal(log: any) {
    this.selectedLogId = log.id;
    this.assignForm.reset();
    this.isAssignModalOpen = true;
  }

  assignLog() {
    if (this.assignForm.invalid || !this.selectedLogId) return;

    const userId = this.assignForm.value.userId!;
    this.logService.assign(this.selectedLogId, userId).subscribe({
      next: () => {
        this.isAssignModalOpen = false;
        this.loadStats();
      },
      error: () => {}
    });
  }
}
