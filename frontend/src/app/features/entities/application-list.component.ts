import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../shared/reusable-components/card.component';
import { ApplicationService } from '../../core/services/application.service';
import { Application } from '../../core/models';
import { ButtonComponent } from '../../shared/reusable-components/button.component';
import { ModalComponent } from '../../shared/reusable-components/modal.component';
import { InputComponent } from '../../shared/reusable-components/input.component';
import { SkeletonComponent } from '../../shared/reusable-components/skeleton.component';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-application-list',
  standalone: true,
  imports: [
    CommonModule, 
    CardComponent, 
    ButtonComponent, 
    ModalComponent, 
    InputComponent,
    SkeletonComponent,
    FormsModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Applications</h1>
          <p class="text-slate-500 dark:text-slate-400">Manage registered applications</p>
        </div>
        @if (canModify()) {
          <app-button (onClick)="openCreateModal()">Add Application</app-button>
        }
      </div>

      <!-- Search -->
      <app-card class="py-4">
        <div class="flex flex-col md:flex-row gap-4">
          <div class="flex-1">
            <app-input label="Search Applications" (input)="onSearch($event)"></app-input>
          </div>
        </div>
      </app-card>
      
      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (i of [1,2,3]; track i) {
            <app-card>
              <app-skeleton height="1.5rem" width="60%" class="mb-4"></app-skeleton>
              <app-skeleton height="1rem" width="90%" class="mb-2"></app-skeleton>
              <div class="flex justify-end gap-2 mt-4">
                <app-skeleton height="2rem" width="4rem"></app-skeleton>
                <app-skeleton height="2rem" width="4rem"></app-skeleton>
              </div>
            </app-card>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (app of applications(); track app.id) {
            <app-card [title]="app.name" [subtitle]="app.description" [hasFooter]="true">
              <div class="space-y-4">
                <div class="flex flex-col gap-2">
                  <div class="flex items-center gap-3">
                    <div [class]="'w-3 h-3 rounded-full ' + (app.isActive ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]')"></div>
                    <span class="text-sm font-semibold" [class]="app.isActive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'">
                      {{ app.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </div>
                  @if (app.url) {
                    <div class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l1.1 1.1"></path></svg>
                      {{ app.url }}
                    </div>
                  }
                  @if (app.lastSeen) {
                    <div class="text-xs text-slate-500 dark:text-slate-400 italic">
                      Last seen: {{ app.lastSeen | date:'short' }}
                    </div>
                  }
                </div>
              </div>

              <div footer class="flex justify-end gap-2">
                <app-button variant="ghost" size="sm" (onClick)="checkStatus(app.id)">
                  <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                  Check Status
                </app-button>
                @if (canModify()) {
                  <app-button variant="ghost" size="sm" (onClick)="editApp(app)">
                    <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    Edit
                  </app-button>
                  <app-button variant="danger" size="sm" (onClick)="deleteApp(app.id)">
                    <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    Delete
                  </app-button>
                }
              </div>
            </app-card>
          } @empty {
            <div class="col-span-full py-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
              <h3 class="text-lg font-bold text-slate-900 dark:text-white">No applications found</h3>
            </div>
          }
        </div>
      }

      <app-modal [isOpen]="isModalOpen" [title]="editingId ? 'Edit Application' : 'Add New Application'" (onToggle)="isModalOpen = $event">
        <form [formGroup]="appForm" class="space-y-6">
          <app-input label="Name" formControlName="name"></app-input>
          <app-input label="Description" formControlName="description"></app-input>
          <div class="space-y-1">
            <app-input label="URL (including port)" formControlName="url"></app-input>
            <p class="text-xs text-slate-500 px-1 italic">Example: http://localhost:5020</p>
          </div>
          
          <div class="flex justify-between items-center pt-4">
            <app-button variant="ghost" size="sm" (onClick)="testConnection()" [disabled]="!appForm.get('url')?.valid">
              <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              Test Connection
            </app-button>
            <div class="flex gap-3">
              <app-button variant="secondary" (onClick)="isModalOpen = false">Cancel</app-button>
              <app-button (onClick)="saveApp()" [disabled]="appForm.invalid">
                {{ editingId ? 'Update' : 'Create' }}
              </app-button>
            </div>
          </div>
        </form>
      </app-modal>
    </div>
  `
})
export class ApplicationListComponent implements OnInit {
  private appService = inject(ApplicationService);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);

  applications = signal<Application[]>([]);
  allApps: Application[] = [];
  loading = signal(true);
  isModalOpen = false;
  editingId: string | null = null;

  canModify = computed(() => {
    const user = this.authService.currentUser();
    return user?.roleName !== 'User';
  });

  appForm = this.fb.group({
    name: ['', [Validators.required]],
    description: [''],
    url: ['', [Validators.required, Validators.pattern('https?://.+')]]
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);
    this.appService.getList()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (apps) => {
          this.applications.set(apps);
          this.allApps = apps;
        },
        error: () => {}
      });
  }

  testConnection() {
    const url = this.appForm.get('url')?.value;
    if (!url) return;
  }

  onSearch(event: Event) {
    const query = (event.target as HTMLInputElement).value.toLowerCase();
    if (!query) {
      this.applications.set(this.allApps);
      return;
    }
    this.applications.set(
      this.allApps.filter(a => 
        a.name.toLowerCase().includes(query) || 
        (a.description?.toLowerCase().includes(query)) ||
        (a.url?.toLowerCase().includes(query))
      )
    );
  }

  openCreateModal() {
    this.editingId = null;
    this.appForm.reset();
    this.isModalOpen = true;
  }

  editApp(app: Application) {
    this.editingId = app.id;
    this.appForm.patchValue({
      name: app.name,
      description: app.description,
      url: app.url
    });
    this.isModalOpen = true;
  }

  checkStatus(id: string) {
    this.appService.checkStatus(id).subscribe({
      next: () => this.loadData(),
      error: () => {}
    });
  }

  saveApp() {
    if (this.appForm.invalid) return;
    const data = this.appForm.value;
    
    if (this.editingId) {
      this.appService.update(this.editingId, { ...data, id: this.editingId } as Application)
        .subscribe({
          next: () => {
            this.loadData();
            this.isModalOpen = false;
          },
          error: () => {}
        });
    } else {
      this.appService.create(data as Application)
        .subscribe({
          next: () => {
            this.loadData();
            this.isModalOpen = false;
          },
          error: () => {}
        });
    }
  }

  deleteApp(id: string) {
    if (confirm('Delete this application?')) {
      this.appService.delete(id).subscribe({
        next: () => this.loadData(),
        error: () => {}
      });
    }
  }
}
