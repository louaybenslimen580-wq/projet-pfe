import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../shared/reusable-components/card.component';
import { ButtonComponent } from '../../shared/reusable-components/button.component';
import { ModalComponent } from '../../shared/reusable-components/modal.component';
import { InputComponent } from '../../shared/reusable-components/input.component';
import { Role } from '../../core/models';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RoleService } from './role.service';
import { SkeletonComponent } from '../../shared/reusable-components/skeleton.component';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [
    CommonModule, 
    CardComponent, 
    ButtonComponent, 
    ModalComponent, 
    InputComponent,
    FormsModule, 
    ReactiveFormsModule, 
    SkeletonComponent
  ],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Roles</h1>
          <p class="text-slate-500 dark:text-slate-400">Manage platform roles and permissions</p>
        </div>
        <app-button (onClick)="openCreateModal()">
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Add Role
        </app-button>
      </div>

      <!-- Search & Filters -->
      <app-card class="py-4">
        <div class="flex flex-col md:flex-row gap-4">
          <div class="flex-1">
            <app-input label="Search Roles" placeholder="Search by name..." (input)="onSearch($event)"></app-input>
          </div>
        </div>
      </app-card>

      <!-- Grid View -->
      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (i of [1,2,3]; track i) {
            <app-card [hover]="false">
              <app-skeleton height="1.5rem" width="60%" class="mb-4"></app-skeleton>
              <app-skeleton height="1rem" width="90%" class="mb-2"></app-skeleton>
              <app-skeleton height="1rem" width="40%" class="mb-6"></app-skeleton>
              <div class="flex justify-between">
                <app-skeleton height="2rem" width="4rem" variant="rect"></app-skeleton>
                <div class="flex gap-2">
                  <app-skeleton height="2rem" width="2rem" variant="circle"></app-skeleton>
                  <app-skeleton height="2rem" width="2rem" variant="circle"></app-skeleton>
                </div>
              </div>
            </app-card>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (role of roles(); track role.id) {
            <app-card [title]="role.name" [hasFooter]="true">
              <div class="space-y-4">
                <div class="flex items-center gap-2">
                  <div class="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold">
                    {{ role.name.charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <p class="text-sm font-medium text-slate-900 dark:text-white">{{ role.name }}</p>
                  </div>
                </div>
              </div>
              
              <div footer class="flex justify-between items-center">
                <app-button variant="ghost" size="sm">View Details</app-button>
                <div class="flex gap-2">
                  <button class="p-2 text-slate-400 hover:text-primary-500 transition-colors" (click)="editRole(role)">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                  </button>
                  <button (click)="deleteRole(role.id)" class="p-2 text-slate-400 hover:text-red-500 transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                  </button>
                </div>
              </div>
            </app-card>
          } @empty {
            <div class="col-span-full py-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">No roles found</h3>
              <p class="text-slate-500 dark:text-slate-400">Try adjusting your search or add a new role.</p>
            </div>
          }
        </div>
      }

      <app-modal [isOpen]="isModalOpen" [title]="editingId ? 'Edit Role' : 'Add New Role'" (onToggle)="isModalOpen = $event">
        <form [formGroup]="roleForm" class="space-y-6">
          <app-input label="Role Name" formControlName="name" placeholder="Enter role name"></app-input>
          
          <div class="flex justify-end gap-3 pt-4">
            <app-button variant="secondary" (onClick)="isModalOpen = false">Cancel</app-button>
            <app-button (onClick)="saveRole()" [disabled]="roleForm.invalid">
              {{ editingId ? 'Update Role' : 'Create Role' }}
            </app-button>
          </div>
        </form>
      </app-modal>
    </div>
  `
})
export class RoleListComponent implements OnInit {
  private roleService = inject(RoleService);
  private fb = inject(FormBuilder);

  roles = signal<Role[]>([]);
  allRoles: Role[] = [];
  loading = signal(true);
  isModalOpen = false;
  editingId: string | null = null;

  roleForm = this.fb.group({
    name: ['', [Validators.required]]
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    this.roleService.getList()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => {
          this.roles.set(data);
          this.allRoles = data;
        },
        error: () => {}
      });
  }

  onSearch(event: Event) {
    const query = (event.target as HTMLInputElement).value.toLowerCase();
    if (!query) {
      this.roles.set(this.allRoles);
      return;
    }
    this.roles.set(
      this.allRoles.filter(r => 
        r.name.toLowerCase().includes(query)
      )
    );
  }

  openCreateModal() {
    this.editingId = null;
    this.roleForm.reset();
    this.isModalOpen = true;
  }

  editRole(role: Role) {
    this.editingId = role.id;
    this.roleForm.patchValue({
      name: role.name
    });
    this.isModalOpen = true;
  }

  saveRole() {
    if (this.roleForm.invalid) return;

    const roleData = this.roleForm.value as Role;
    
    if (this.editingId) {
      this.roleService.update(this.editingId, { ...roleData, id: this.editingId })
        .subscribe({
          next: () => {
            this.loadData();
            this.isModalOpen = false;
          },
          error: () => {}
        });
    } else {
      this.roleService.create(roleData)
        .subscribe({
          next: () => {
            this.loadData();
            this.isModalOpen = false;
          },
          error: () => {}
        });
    }
  }

  deleteRole(id: string) {
    if (confirm('Are you sure you want to delete this role?')) {
      this.roleService.delete(id).subscribe({
        next: () => this.loadData(),
        error: () => {}
      });
    }
  }
}
