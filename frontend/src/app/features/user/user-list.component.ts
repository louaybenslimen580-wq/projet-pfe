import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../shared/reusable-components/card.component';
import { ButtonComponent } from '../../shared/reusable-components/button.component';
import { ModalComponent } from '../../shared/reusable-components/modal.component';
import { InputComponent } from '../../shared/reusable-components/input.component';
import { SelectComponent } from '../../shared/reusable-components/select.component';
import { User, Role } from '../../core/models';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UserService } from './user.service';
import { RoleService } from '../role/role.service';
import { AuthService } from '../../core/services/auth.service';
import { SkeletonComponent } from '../../shared/reusable-components/skeleton.component';
import { finalize, forkJoin } from 'rxjs';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule, 
    CardComponent, 
    ButtonComponent, 
    ModalComponent, 
    InputComponent, 
    SelectComponent,
    FormsModule, 
    ReactiveFormsModule, 
    SkeletonComponent
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Users</h1>
          <p class="text-slate-500 dark:text-slate-400">Manage platform users and their roles</p>
        </div>
        @if (canCreate()) {
          <app-button (onClick)="openCreateModal()">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            Add User
          </app-button>
        }
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <app-card>
          <div class="flex items-center gap-2">
            <div class="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
              <svg class="w-4 h-4 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Total Users</p>
              <p class="text-xl font-bold text-slate-900 dark:text-white">{{ allUsers().length }}</p>
            </div>
          </div>
        </app-card>
        
        <app-card>
          <div class="flex items-center gap-2">
            <div class="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <svg class="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
              </svg>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Admins</p>
              <p class="text-xl font-bold text-slate-900 dark:text-white">{{ adminCount() }}</p>
            </div>
          </div>
        </app-card>
        
        <app-card>
          <div class="flex items-center gap-2">
            <div class="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
              </svg>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Managers</p>
              <p class="text-xl font-bold text-slate-900 dark:text-white">{{ managerCount() }}</p>
            </div>
          </div>
        </app-card>
        
        <app-card>
          <div class="flex items-center gap-2">
            <div class="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <svg class="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Regular Users</p>
              <p class="text-xl font-bold text-slate-900 dark:text-white">{{ regularUserCount() }}</p>
            </div>
          </div>
        </app-card>
      </div>

      <!-- Search & View Toggle -->
      <app-card class="py-4">
        <div class="flex flex-col md:flex-row gap-4 items-end">
          <div class="flex-1">
            <app-input label="Search Users"  (input)="onSearch($event)"></app-input>
          </div>
          <div class="flex gap-2">
            <button (click)="viewMode.set('grid')" [class]="'p-2 rounded-lg border transition-colors ' + (viewMode() === 'grid' ? 'bg-primary-50 border-primary-200 text-primary-600 dark:bg-primary-900/20 dark:border-primary-800 dark:text-primary-400' : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800')">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>
              </svg>
            </button>
            <button (click)="viewMode.set('table')" [class]="'p-2 rounded-lg border transition-colors ' + (viewMode() === 'table' ? 'bg-primary-50 border-primary-200 text-primary-600 dark:bg-primary-900/20 dark:border-primary-800 dark:text-primary-400' : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800')">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
              </svg>
            </button>
          </div>
        </div>
      </app-card>

      <!-- Loading State -->
      @if (loading()) {
        @if (viewMode() === 'grid') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            @for (i of [1,2,3,4,5,6]; track i) {
              <app-card [hover]="false">
                <div class="flex items-center gap-3 mb-4">
                  <app-skeleton height="3rem" width="3rem" rounded="rounded-full"></app-skeleton>
                  <div class="flex-1">
                    <app-skeleton height="1.25rem" width="60%" class="mb-2"></app-skeleton>
                    <app-skeleton height="1rem" width="80%"></app-skeleton>
                  </div>
                </div>
                <div class="flex justify-between items-center mt-4">
                  <app-skeleton height="2rem" width="5rem" rounded="rounded-lg"></app-skeleton>
                  <div class="flex gap-2">
                    <app-skeleton height="2rem" width="2rem" rounded="rounded-lg"></app-skeleton>
                    <app-skeleton height="2rem" width="2rem" rounded="rounded-lg"></app-skeleton>
                  </div>
                </div>
              </app-card>
            }
          </div>
        } @else {
          <app-card>
            <div class="space-y-4">
              @for (i of [1,2,3,4,5]; track i) {
                <div class="flex items-center gap-4">
                  <app-skeleton height="2.5rem" width="2.5rem" rounded="rounded-full"></app-skeleton>
                  <div class="flex-1">
                    <app-skeleton height="1rem" width="40%" class="mb-2"></app-skeleton>
                    <app-skeleton height="0.75rem" width="60%"></app-skeleton>
                  </div>
                  <app-skeleton height="1.5rem" width="4rem" rounded="rounded-full"></app-skeleton>
                </div>
              }
            </div>
          </app-card>
        }
      } @else {
        <!-- Grid View -->
        @if (viewMode() === 'grid') {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @for (user of users(); track user.id) {
              <app-card [hover]="true" [hasFooter]="true">
                <div class="space-y-6">
                  <div class="flex items-start gap-4">
                    <div class="w-14 h-14 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-900/10 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400 shadow-inner">
                      {{ user.username.charAt(0).toUpperCase() }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <h3 class="font-semibold text-lg text-slate-900 dark:text-white truncate">{{ user.username }}</h3>
                      <p class="text-sm text-slate-500 dark:text-slate-400 truncate mt-1">{{ user.email }}</p>
                    </div>
                  </div>
                  
                  <div class="flex items-center gap-2 pt-2">
                    <span [class]="'px-4 py-1.5 rounded-full text-xs font-semibold ' + getRoleBadgeClass(user.roleName)">
                      {{ user.roleName || 'No Role' }}
                    </span>
                  </div>
                </div>
                
                <div footer class="flex justify-between items-center pt-4">
                  <div class="flex gap-3">
                    <app-button variant="ghost" size="sm" (click)="editUser(user)">
                      <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                      </svg>
                      Edit
                    </app-button>
                  </div>
                  
                  @if (isAdmin()) {
                    <button (click)="deleteUser(user.id)" class="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete User">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                      </svg>
                    </button>
                  }
                </div>
              </app-card>
            } @empty {
              <div class="col-span-full py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                  </svg>
                </div>
                <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">No users found</h3>
                <p class="text-slate-500 dark:text-slate-400 mb-6">Try adjusting your search or add a new user.</p>
                @if (canCreate()) {
                  <app-button (onClick)="openCreateModal()">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                    </svg>
                    Add First User
                  </app-button>
                }
              </div>
            }
          </div>
        } @else {
          <!-- Table View -->
          <app-card>
            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b border-slate-200 dark:border-slate-700">
                    <th class="text-left py-4 px-4 font-semibold text-slate-900 dark:text-white">User</th>
                    <th class="text-left py-4 px-4 font-semibold text-slate-900 dark:text-white">Email</th>
                    <th class="text-left py-4 px-4 font-semibold text-slate-900 dark:text-white">Role</th>
                    <th class="text-right py-4 px-4 font-semibold text-slate-900 dark:text-white">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  @for (user of users(); track user.id) {
                    <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td class="py-6 px-4">
                        <div class="flex items-center gap-3">
                          <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-900/10 flex items-center justify-center font-semibold text-primary-600 dark:text-primary-400">
                            {{ user.username.charAt(0).toUpperCase() }}
                          </div>
                          <span class="font-medium text-slate-900 dark:text-white">{{ user.username }}</span>
                        </div>
                      </td>
                      <td class="py-6 px-4 text-slate-500 dark:text-slate-400">{{ user.email }}</td>
                      <td class="py-6 px-4">
                        <span [class]="'px-3 py-1 rounded-full text-xs font-semibold ' + getRoleBadgeClass(user.roleName)">
                          {{ user.roleName || 'No Role' }}
                        </span>
                      </td>
                      <td class="py-6 px-4 text-right">
                        <div class="flex items-center justify-end gap-2">
                          <app-button variant="ghost" size="sm" (click)="editUser(user)">
                            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                            </svg>
                            Edit
                          </app-button>
                          @if (isAdmin()) {
                            <button (click)="deleteUser(user.id)" class="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete User">
                              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                              </svg>
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="py-16 text-center">
                        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                          <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
                          </svg>
                        </div>
                        <h3 class="text-lg font-bold text-slate-900 dark:text-white mb-2">No users found</h3>
                        <p class="text-slate-500 dark:text-slate-400">Try adjusting your search or add a new user.</p>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </app-card>
        }
      }

      <!-- User Form Modal -->
      <app-modal [isOpen]="isModalOpen" [title]="editingId ? 'Edit User' : 'Add New User'" (onToggle)="isModalOpen = $event">
        <form [formGroup]="userForm" class="space-y-6">
          <app-input 
            label="Username" 
            formControlName="username" 
          ></app-input>
          
          <app-input 
            label="Email" 
            formControlName="email" 
            type="email" 
          ></app-input>
          
          @if (!editingId) {
            <app-input 
              label="Password" 
              formControlName="passwordHash" 
              type="password" 
            ></app-input>
          }
          
          <app-select 
            label="Role" 
            formControlName="roleId" 
            [options]="roleOptions()"
            placeholder="Select user role"
          ></app-select>
          
          <div class="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <app-button variant="secondary" (onClick)="isModalOpen = false">Cancel</app-button>
            <app-button (onClick)="saveUser()" [disabled]="userForm.invalid">
              {{ editingId ? 'Update User' : 'Create User' }}
            </app-button>
          </div>
        </form>
      </app-modal>
    </div>
  `
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);
  private roleService = inject(RoleService);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  users = signal<User[]>([]);
  roles = signal<Role[]>([]);
  allUsers = signal<User[]>([]);
  loading = signal(true);
  isModalOpen = false;
  editingId: string | null = null;
  viewMode = signal<'grid' | 'table'>('grid');

  isAdmin = computed(() => (this.authService.currentUser() as User | null)?.roleName === 'Admin');
  isManager = computed(() => (this.authService.currentUser() as User | null)?.roleName === 'Manager');
  canCreate = computed(() => this.isAdmin() || this.isManager());

  roleOptions = computed(() => 
    this.roles().map(r => ({ label: r.name, value: r.id }))
  );

  adminCount = computed(() => 
    this.allUsers().filter(u => u.roleName === 'Admin').length
  );

  managerCount = computed(() => 
    this.allUsers().filter(u => u.roleName === 'Manager').length
  );

  regularUserCount = computed(() => 
    this.allUsers().filter(u => u.roleName === 'User').length
  );

  userForm = this.fb.group({
    username: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    passwordHash: ['', []],
    roleId: ['', [Validators.required]]
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    forkJoin({
      roles: this.roleService.getList(),
      users: this.userService.getList()
    }).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: ({ roles, users }) => {
        this.roles.set(roles);
        this.users.set(users);
        this.allUsers.set(users);
      },
      error: () => {}
    });
  }

  onSearch(event: Event) {
    const query = (event.target as HTMLInputElement).value.toLowerCase();
    if (!query) {
      this.users.set(this.allUsers());
      return;
    }
    this.users.set(
      this.allUsers().filter(u => 
        u.username.toLowerCase().includes(query) || 
        u.email.toLowerCase().includes(query)
      )
    );
  }

  getRoleBadgeClass(roleName?: string) {
    switch(roleName) {
      case 'Admin':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      case 'Manager':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'User':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400';
    }
  }

  openCreateModal() {
    this.editingId = null;
    this.userForm.reset();
    this.isModalOpen = true;
  }

  editUser(user: User) {
    this.editingId = user.id;
    this.userForm.patchValue({
      username: user.username,
      email: user.email,
      roleId: user.roleId,
      passwordHash: ''
    });
    this.isModalOpen = true;
  }

  saveUser() {
    if (this.userForm.invalid) return;

    const userData = this.userForm.value as User;
    
    if (this.editingId) {
      const updateData = { ...userData, id: this.editingId };
      // Don't send password if not modified
      if (!updateData.passwordHash) {
        delete (updateData as any).passwordHash;
      }
      
      this.userService.update(this.editingId, updateData).subscribe({
        next: () => {
          this.loadData();
          this.isModalOpen = false;
        },
        error: () => {}
      });
    } else {
      // Ensure password is present when creating
      if (!this.userForm.value.passwordHash) {
        return;
      }
      
      this.userService.create(userData).subscribe({
        next: () => {
          this.loadData();
          this.isModalOpen = false;
        },
        error: () => {}
      });
    }
  }

  deleteUser(id: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.delete(id).subscribe({
        next: () => {
          this.loadData();
        },
        error: () => {}
      });
    }
  }
}
