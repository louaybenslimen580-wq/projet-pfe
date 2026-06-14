# Modern Angular Frontend

A visually stunning Angular frontend built with Tailwind CSS, following contemporary UI/UX best practices.

## Features

- **Angular 17+**: Standalone components, signals for state management, and modern routing.
- **Tailwind CSS 3.4+**: Custom theme extensions, glassmorphism, and responsive design.
- **Dark Mode Support**: Built-in toggle with persistent preference.
- **Modern UI Components**: Reusable buttons, cards, inputs, modals, and toast notifications.
- **Creative Touches**: Smooth animations (GSAP/Angular Animations), glassmorphism, and interactive charts (Chart.js).
- **Core Services**: Robust Auth service, API handling, and global error interceptors.

## Prerequisites

- Node.js (v18 or later)
- npm (v9 or later)

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm start
   ```
   Navigate to `http://localhost:4200/`.

3. **Build for Production**:
   ```bash
   npm run build
   ```

## Project Structure

- `src/app/core`: Services, models, interceptors, and guards.
- `src/app/shared`: Common UI components, directives, and pipes.
- `src/app/features`: Feature modules (Auth, Dashboard, Entities).
- `src/environments`: Environment configurations.

## API Integration

The project is configured to communicate with a C# RESTful API. Update the API URL in `src/environments/environment.ts`.

- **Auth**: JWT-based authentication handled via `AuthService` and `AuthInterceptor`.
- **Error Handling**: Global `ErrorInterceptor` catches 4xx/5xx responses and displays toast notifications.
