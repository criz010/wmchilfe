import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LocationService } from '../../services/location.service';
import { Location } from '../../models/location.model';

@Component({
  selector: 'app-location-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="location-list-container">
      <h2>Saved Locations</h2>
      <div class="location-grid">
        <div *ngFor="let location of locations" class="location-card">
          <div class="location-details">
            <p>Latitude: {{location.latitude}}</p>
            <p>Longitude: {{location.longitude}}</p>
            <p>Time: {{location.timestamp | date:'medium'}}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .location-list-container {
      padding: 2rem;
    }

    .location-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }

    .location-card {
      background-color: white;
      border-radius: 8px;
      padding: 1rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .location-details p {
      margin: 0.5rem 0;
    }

    @media (max-width: 768px) {
      .location-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class LocationListComponent implements OnInit {
  locations: Location[] = [];

  constructor(private locationService: LocationService) {}

  ngOnInit() {
    this.loadLocations();
  }

  private loadLocations() {
    this.locationService.getLocations().subscribe({
      next: (locations) => this.locations = locations,
      error: (error) => console.error('Error loading locations:', error)
    });
  }
}