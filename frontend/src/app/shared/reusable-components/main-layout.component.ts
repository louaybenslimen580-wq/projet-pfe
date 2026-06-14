import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from './sidebar.component';
import { TopbarComponent } from './topbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, TopbarComponent],
  template: `
    <div class="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <app-sidebar class="hidden lg:block fixed h-full"></app-sidebar>
      
      <div class="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <app-topbar></app-topbar>
        
        <main class="flex-1 p-8">
          <div class="max-w-7xl mx-auto animate-fade-in">
            <router-outlet></router-outlet>
          </div>
        </main>
        
        <footer class="p-8 border-t border-slate-200 dark:border-slate-800 text-center text-slate-500 text-sm">
          &copy; 2026 ModernApp. All rights reserved. Built with Angular & Tailwind CSS.
        </footer>
      </div>
    </div>
  `
})
export class MainLayoutComponent {}
