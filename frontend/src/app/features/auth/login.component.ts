import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { CardComponent } from '../../shared/reusable-components/card.component';
import { ButtonComponent } from '../../shared/reusable-components/button.component';
import { InputComponent } from '../../shared/reusable-components/input.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, CardComponent, ButtonComponent, InputComponent],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat p-4" 
         [style.backgroundImage]="'url(/assets/img/polina_logo.jpg\)'">
      <app-card class="w-full max-w-md relative z-10" title="Welcome Back" subtitle="Login to your account">
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <app-input label="Username" formControlName="username"></app-input>
          <app-input label="Password" formControlName="password" type="password"></app-input>
          
          <app-button type="submit" class="w-full" [disabled]="loginForm.invalid || loading">
            {{ loading ? 'Logging in...' : 'Login' }}
          </app-button>
        </form>
      </app-card>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  loading = false;

  onSubmit() {
    if (this.loginForm.invalid) return;
    
    this.loading = true;
    const { username, password } = this.loginForm.value;
    
    this.authService.login({ username: username!, password: password! }).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}