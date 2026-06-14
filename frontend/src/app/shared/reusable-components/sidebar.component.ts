import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="w-64 h-screen glass border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300">
      <div class="p-6 flex items-center gap-3">
        <div class="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-600 rounded-xl shadow-lg flex items-center justify-center text-white">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
        </div>
        <span class="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-400">
          Monitoring Platform
        </span>
      </div>

      <nav class="flex-1 px-4 space-y-1 mt-4">
        @for (item of filteredMenuItems(); track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400"
            class="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all group"
          >
            <div [innerHTML]="item.icon" class="w-5 h-5 transition-transform group-hover:scale-110"></div>
            <span class="font-medium">{{ item.label }}</span>
          </a>
        }
      </nav>

      <div class="p-4 mt-auto">
        <div class="p-4 rounded-2xl bg-gradient-to-br from-primary-600 to-accent-600 text-white shadow-xl shadow-primary-500/20">
          <p class="text-xs font-medium opacity-80">Logged in as</p>
          <p class="font-bold truncate">{{ authService.currentUser()?.username }}</p>
          <button 
            (click)="authService.logout()"
            class="mt-3 w-full py-2 px-4 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  authService = inject(AuthService);

  isAdmin = computed(() => (this.authService.currentUser() as User | null)?.roleName === 'Admin');
  isManager = computed(() => (this.authService.currentUser() as User | null)?.roleName === 'Manager');

  menuItems = [
            { 
                label: 'Dashboard', 
                path: '/dashboard', 
                icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>' 
            },
            { 
                label: 'Applications', 
                path: '/entities/applications', 
                icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>' 
            },
            { 
                label: 'Logs', 
                path: '/logs', 
                icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>' 
            },
            { 
                label: 'My Assigned Logs', 
                path: '/my-assigned-logs', 
                adminOrManagerOnly: true,
                icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>' 
            },
            { 
                label: 'Users', 
                path: '/user', 
                adminOrManagerOnly: true,
                icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>' 
            },
            { 
                label: 'AI Assistant', 
                path: '/ai-chatbot', 
                adminOrManagerOnly: true,
                icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>' 
            }
        ];

  filteredMenuItems = computed(() => {
    const isAdmin = this.isAdmin();
    const isManager = this.isManager();
    return this.menuItems.filter((item: any) => 
      !item.adminOnly && !item.adminOrManagerOnly || 
      item.adminOnly && isAdmin || 
      item.adminOrManagerOnly && (isAdmin || isManager)
    );
  });
}
