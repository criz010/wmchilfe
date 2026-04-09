import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, forkJoin, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Location } from '../models/location.model';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

interface PendingLocation {
  userid: number;
  latitude: number;
  longitude: number;
  time: string; // ISO string
}

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private apiUrl = `${environment.serverUrl}/users`;
  private readonly STORAGE_KEY = 'pending_locations';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // Listen for SYNC_LOCATIONS messages sent by the service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event: MessageEvent) => {
        if (event.data?.type === 'SYNC_LOCATIONS') {
          this.flushPending().subscribe();
        }
      });
    }
  }

  saveLocation(latitude: number, longitude: number): Observable<Location> {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const payload: PendingLocation = {
      userid: user.id,
      latitude,
      longitude,
      time: new Date().toISOString()
    };

    return this.http.post<Location>(`${this.apiUrl}/location`, payload).pipe(
      catchError((err) => {
        // Network failed: queue locally and schedule a background sync
        this.savePending(payload);
        this.registerSync();
        return throwError(() => err);
      })
    );
  }

  getLocations(): Observable<Location[]> {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    return this.http.get<Location[]>(`${this.apiUrl}/locations/${user.id}`);
  }

  /** Sends all queued locations to the backend. Called when SW fires SYNC_LOCATIONS. */
  private flushPending(): Observable<void> {
    const pending = this.getPending();
    if (pending.length === 0) return of(void 0);

    const requests = pending.map((entry, i) =>
      this.http.post<Location>(`${this.apiUrl}/location`, entry).pipe(
        map(() => i),          // resolve with index on success
        catchError(() => of(null)) // keep null for failures
      )
    );

    return forkJoin(requests).pipe(
      tap((results) => {
        // Keep only entries whose request failed; remove successfully synced ones
        const remaining = pending.filter((_, i) => results[i] === null);
        if (remaining.length === 0) {
          localStorage.removeItem(this.STORAGE_KEY);
        } else {
          localStorage.setItem(this.STORAGE_KEY, JSON.stringify(remaining));
        }
      }),
      map(() => void 0)
    );
  }

  private savePending(entry: PendingLocation): void {
    const pending = this.getPending();
    pending.push(entry);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.deduplicatePending(pending)));
  }

  /**
   * Conflict resolution: for identical userid+lat+lng combos, keep the newest.
   * Result is sorted oldest→newest so the server receives them in chronological order.
   */
  private deduplicatePending(entries: PendingLocation[]): PendingLocation[] {
    const seen = new Map<string, PendingLocation>();
    for (const e of entries) {
      const key = `${e.userid}:${e.latitude}:${e.longitude}`;
      const existing = seen.get(key);
      if (!existing || new Date(e.time) > new Date(existing.time)) {
        seen.set(key, e);
      }
    }
    return Array.from(seen.values()).sort(
      (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
    );
  }

  private getPending(): PendingLocation[] {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY) ?? '[]');
    } catch {
      return [];
    }
  }

  private registerSync(): void {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      navigator.serviceWorker.ready.then((reg) => {
        (reg as any).sync.register('sync-locations').catch(console.error);
      });
    }
  }
}
