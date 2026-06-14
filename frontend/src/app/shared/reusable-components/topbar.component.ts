import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../core/services/theme.service';
import { AuthService } from '../../core/services/auth.service';
import { ModalComponent } from './modal.component';
import { InputComponent } from './input.component';
import { ButtonComponent } from './button.component';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, ModalComponent, InputComponent, ButtonComponent, ReactiveFormsModule],
  template: `
    <header class="h-16 glass border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 sticky top-0 z-40">
      <div class="flex items-center gap-4">
        <h2 class="text-xl font-semibold text-slate-800 dark:text-slate-100">Welcome, {{ authService.currentUser()?.username }}!</h2>
      </div>

      <div class="flex items-center gap-4">
        <!-- Search -->
        <div class="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-4 py-2 w-64">
          <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <input 
            type="text" 
            placeholder="Search..." 
            class="bg-transparent border-none focus:ring-0 text-sm ml-2 w-full text-slate-600 dark:text-slate-300"
          >
        </div>

        <!-- Dark Mode Toggle -->
        <button 
          (click)="themeService.toggleDarkMode()"
          class="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all group"
        >
          @if (themeService.darkMode()) {
            <svg class="w-5 h-5 text-amber-400 group-hover:rotate-12 transition-transform" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z"></path>
            </svg>
          } @else {
            <svg class="w-5 h-5 text-slate-600 group-hover:-rotate-12 transition-transform" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path>
            </svg>
          }
        </button>

        <!-- User Profile -->
        <div 
          class="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700 relative group cursor-pointer"
          (click)="showDropdown.set(!showDropdown())"
        >
          <div class="text-right hidden sm:block">
            <p class="text-sm font-bold text-slate-800 dark:text-slate-100">{{ authService.currentUser()?.username }}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Administrator</p>
          </div>
          <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-primary-500 to-accent-500 p-0.5">
            <div class="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center">
              <span class="text-sm font-bold text-primary-600 uppercase">
                {{ authService.currentUser()?.username?.substring(0, 2) }}
              </span>
            </div>
          </div>

          <!-- Profile Dropdown -->
          <div 
            [class.opacity-100]="showDropdown()"
            [class.visible]="showDropdown()"
            class="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden"
          >
            <button (click)="openChangePassword(); $event.stopPropagation()" class="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              Change Password
            </button>
            <button (click)="authService.logout(); $event.stopPropagation()" class="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Change Password Modal -->
    <app-modal [isOpen]="isModalOpen()" title="Change Password" (onToggle)="isModalOpen.set($event)">
      <form [formGroup]="passwordForm" class="space-y-4">
        <app-input 
          label="Current Password" 
          formControlName="currentPassword" 
          type="password" 
          placeholder="Enter current password"
          [error]="passwordForm.get('currentPassword')?.touched && passwordForm.get('currentPassword')?.hasError('required') ? 'Current password is required' : ''"
        ></app-input>

        <app-input 
          label="New Password" 
          formControlName="newPassword" 
          type="password" 
          placeholder="Enter new password (min 6 chars)"
          [error]="passwordForm.get('newPassword')?.touched && passwordForm.get('newPassword')?.invalid ? 'Password must be at least 6 characters' : ''"
        ></app-input>

        <app-input 
          label="Confirm New Password" 
          formControlName="confirmPassword" 
          type="password" 
          placeholder="Confirm new password"
          [error]="passwordForm.get('confirmPassword')?.touched && passwordForm.hasError('notSame') ? 'Passwords do not match' : ''"
        ></app-input>
        
        <div class="flex justify-end gap-3 pt-4">
          <app-button variant="secondary" (onClick)="isModalOpen.set(false)">Cancel</app-button>
          <app-button (onClick)="submitChangePassword()" [disabled]="passwordForm.invalid || loading()">
            {{ loading() ? 'Updating...' : 'Update Password' }}
          </app-button>
        </div>
      </form>
    </app-modal>
  `
})
export class TopbarComponent {
  themeService = inject(ThemeService);
  authService = inject(AuthService);
  private fb = inject(FormBuilder);

  isModalOpen = signal(false);
  loading = signal(false);
  showDropdown = signal(false);

  passwordForm = this.fb.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, {
    validators: (group) => {
      const pass = group.get('newPassword')?.value;
      const confirmPass = group.get('confirmPassword')?.value;
      return pass === confirmPass ? null : { notSame: true };
    }
  });

  openChangePassword() {
    this.showDropdown.set(false);
    this.passwordForm.reset();
    this.isModalOpen.set(true);
  }

  submitChangePassword() {
    if (this.passwordForm.invalid) return;
    
    this.loading.set(true);
    const { currentPassword, newPassword } = this.passwordForm.value;
    
    this.authService.changePassword({ currentPassword: currentPassword!, newPassword: newPassword! }).subscribe({
      next: () => {
        this.isModalOpen.set(false);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
