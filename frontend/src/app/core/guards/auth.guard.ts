import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirect to the login page if not authenticated
  return router.parseUrl('/auth/login');
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  // Redirect to the dashboard if already authenticated
  return router.parseUrl('/dashboard');
};

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() && authService.currentUser()?.roleName === 'Admin') {
    return true;
  }

  // Redirect to dashboard if not an admin
  return router.parseUrl('/dashboard');
};

export const adminOrManagerGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const userRole = authService.currentUser()?.roleName;
  if (authService.isAuthenticated() && (userRole === 'Admin' || userRole === 'Manager')) {
    return true;
  }

  // Redirect to dashboard if not authorized
  return router.parseUrl('/dashboard');
};
