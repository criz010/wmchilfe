import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import * as L from 'leaflet';
import { LocationService } from '../../services/location.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-tracker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="h-full w-full flex flex-col relative overflow-hidden">
      <!-- Map Container -->
      <div id="map" class="flex-1 w-full z-0 relative"></div>

      <!-- Floating Action Button -->
      <div class="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <button (click)="toggleTracking()" 
          class="px-6 py-3 rounded-full text-white font-semibold shadow-lg transition-transform transform hover:scale-105"
          [ngClass]="isTracking ? 'bg-red-500 hover:bg-red-600' : 'bg-indigo-600 hover:bg-indigo-700'">
          {{ isTracking ? 'Stop Tracking' : 'Start Tracking' }}
        </button>
      </div>

    </div>
  `
})
export class TrackerComponent implements OnInit, OnDestroy {
  private map!: L.Map;
  private currentMarker: L.Marker | null = null;
  private customIcon!: L.Icon;
  private polyline!: L.Polyline;

  isTracking = false;
  private watchId: number | null = null;

  constructor(
    private locationService: LocationService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.initCustomIcon();
    this.initializeMap();
    this.loadLocationHistory();
  }

  ngOnDestroy() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
    }
  }

  private initCustomIcon() {
    this.customIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
  }

  private initializeMap() {
    this.map = L.map('map').setView([48.2082, 16.3738], 13); // Default Vienna
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
    }).addTo(this.map);

    this.polyline = L.polyline([], { color: 'blue', weight: 4, opacity: 0.7 }).addTo(this.map);
  }

  private loadLocationHistory() {
    this.locationService.getLocations().subscribe({
      next: (locations) => {
        if (!locations || locations.length === 0) return;
        
        // Draw path of all historical points
        const latLngs = locations.map(loc => [loc.latitude, loc.longitude] as L.LatLngExpression);
        this.polyline.setLatLngs(latLngs);

        // Put a marker at the last known location and pan map
        const latest = locations[locations.length - 1];
        this.updateMarker(latest.latitude, latest.longitude);
        this.map.setView([latest.latitude, latest.longitude], 15);
      },
      error: (err) => console.error('Could not load history:', err)
    });
  }

  toggleTracking() {
    if (this.isTracking) {
      this.stopTracking();
    } else {
      this.startTracking();
    }
  }

  private startTracking() {
    if (!('geolocation' in navigator)) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    this.isTracking = true;

    // Save initial location forcefully whenever user starts it
    navigator.geolocation.getCurrentPosition(
      pos => {
         this.saveAndRenderLocation(pos.coords.latitude, pos.coords.longitude);
      },
      err => console.error("Initial GPS err:", err)
    );

    // Watch position
    this.watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Optionally skip saving if distance is too small, but here we just blindly save on every update
        this.saveAndRenderLocation(latitude, longitude);
      },
      (error) => {
        console.error('Error getting location stream:', error);
        this.stopTracking();
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );
  }

  private stopTracking() {
    this.isTracking = false;
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  private saveAndRenderLocation(latitude: number, longitude: number) {
    this.locationService.saveLocation(latitude, longitude).subscribe({
      next: () => {
        this.updateMarker(latitude, longitude);
        this.polyline.addLatLng([latitude, longitude]);
        this.map.setView([latitude, longitude], this.map.getZoom() || 15);
      },
      error: (error) => console.error('Error saving location:', error)
    });
  }

  private updateMarker(latitude: number, longitude: number) {
    if (this.currentMarker) {
      this.currentMarker.setLatLng([latitude, longitude]);
    } else {
      this.currentMarker = L.marker([latitude, longitude], { icon: this.customIcon }).addTo(this.map);
    }
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }

  goToLocations() {
    this.router.navigate(['/locations']);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}