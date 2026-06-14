import { Routes } from '@angular/router';
import { MainLayoutComponent } from './shared/reusable-components/main-layout.component';
import { authGuard, guestGuard, adminGuard, adminOrManagerGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
                path: 'logs',
                loadComponent: () => import('./features/logs/log-list.component').then(m => m.LogListComponent)
            },
            {
                path: 'my-assigned-logs',
                canActivate: [adminOrManagerGuard],
                loadComponent: () => import('./features/logs/my-assigned-logs.component').then(m => m.MyAssignedLogsComponent)
            },
            {
                path: 'ai-chatbot',
                canActivate: [adminOrManagerGuard],
                loadComponent: () => import('./features/ai-chatbot/ai-chatbot.component').then(m => m.AiChatbotComponent)
            },
      {
        path: 'user',
        canActivate: [adminOrManagerGuard],
        loadChildren: () => import('./features/user/user.module').then(m => m.UserModule)
      },
      {
        path: 'entities',
        children: [
          {
            path: 'applications',
            loadComponent: () => import('./features/entities/application-list.component').then(m => m.ApplicationListComponent)
          },
          { path: '', redirectTo: 'applications', pathMatch: 'full' }
        ]
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
