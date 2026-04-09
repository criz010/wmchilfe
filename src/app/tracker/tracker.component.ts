import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import * as L from 'leaflet';

@Component({
  selector: 'app-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Navigation Bar -->
      <nav class="bg-white shadow-lg">
        <div class="max-w-7xl mx-auto px-4">
          <div class="flex justify-between h-16">
            <div class="flex items-center">
              <h1 class="text-xl font-bold text-gray-900">Tracker App Basic</h1>
            </div>
            <div class="flex items-center space-x-4">
              <button class="btn btn-secondary" (click)="activeTab = 'links'">Links</button>
              <button class="btn btn-secondary" (click)="activeTab = 'map'">Map</button>
              <button class="btn btn-secondary" (click)="activeTab = 'tracker'">Tracker</button>
              <button class="btn btn-secondary" (click)="activeTab = 'list'">List</button>
              <button class="btn btn-primary" (click)="logout()">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <div class="max-w-7xl mx-auto px-4 py-6">
        <!-- Map Section -->
        <div *ngIf="activeTab === 'map'" class="rounded-lg overflow-hidden shadow-lg">
          <div id="map" class="h-[600px]"></div>
        </div>

        <!-- Registration Form -->
        <div *ngIf="activeTab === 'tracker'" class="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
          <h2 class="text-2xl font-bold mb-6">Register New User</h2>
          <form (ngSubmit)="onRegister()">
            <div class="form-group">
              <label for="regUsername" class="form-label">Username</label>
              <input
                id="regUsername"
                type="text"
                [(ngModel)]="registration.username"
                name="username"
                class="input-field"
              />
            </div>
            <div class="form-group">
              <label for="regPassword" class="form-label">Password</label>
              <input
                id="regPassword"
                type="password"
                [(ngModel)]="registration.password"
                name="password"
                class="input-field"
              />
            </div>
            <div class="form-group">
              <label for="regConfirmPassword" class="form-label">Confirm Password</label>
              <input
                id="regConfirmPassword"
                type="password"
                [(ngModel)]="registration.confirmPassword"
                name="confirmPassword"
                class="input-field"
              />
            </div>
            <div class="form-group">
              <label for="regEmail" class="form-label">Email</label>
              <input
                id="regEmail"
                type="email"
                [(ngModel)]="registration.email"
                name="email"
                class="input-field"
              />
            </div>
            <div class="flex space-x-4">
              <button type="submit" class="btn btn-primary flex-1">Register</button>
              <button type="button" class="btn btn-secondary flex-1" (click)="resetForm()">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class TrackerComponent implements OnInit {
  activeTab = 'map';
  private map!: L.Map;
  
  registration = {
    username: '',
    password: '',
    confirmPassword: '',
    email: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    if (this.activeTab === 'map') {
      setTimeout(() => this.initMap(), 100);
    }
  }

  private initMap(): void {
    this.map = L.map('map').setView([51.505, -0.09], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  onRegister(): void {
    if (this.registration.password !== this.registration.confirmPassword) {
      return;
    }
    
    if (this.authService.register(
      this.registration.username,
      this.registration.password,
      this.registration.email
    )) {
      this.resetForm();
    }
  }

  resetForm(): void {
    this.registration = {
      username: '',
      password: '',
      confirmPassword: '',
      email: ''
    };
  }
}