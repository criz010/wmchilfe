import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <div class="h-screen flex flex-col font-sans">
      <!-- Global Top Navigation Bar -->
      <header *ngIf="authService.currentUser$ | async" class="bg-indigo-600 shadow-md z-50 flex flex-wrap items-center justify-between px-6 py-4">
        <h1 class="text-xl font-bold text-white tracking-wide cursor-pointer flex items-center gap-2" routerLink="/tracker">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Live Tracker
        </h1>
        <nav class="flex gap-4 sm:gap-6 mt-3 sm:mt-0">
          <a routerLink="/tracker" class="text-indigo-100 hover:text-white font-medium cursor-pointer transition">Map</a>
          <a routerLink="/profile" class="text-indigo-100 hover:text-white font-medium cursor-pointer transition">Profile</a>
          <a routerLink="/locations" class="text-indigo-100 hover:text-white font-medium cursor-pointer transition">History</a>
          <a (click)="logout()" class="text-red-300 hover:text-red-100 font-medium cursor-pointer transition ml-4">Logout</a>
        </nav>
      </header>

      <!-- Main Content Outlet -->
      <main class="flex-1 relative overflow-hidden bg-gray-50">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent {
  constructor(public authService: AuthService, private router: Router) {}

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}