import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  private currentUserSubject = new BehaviorSubject<string | null>(null);

  isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  currentUser$ = this.currentUserSubject.asObservable();

  login(username: string, password: string): boolean {
    // Mock login - replace with actual API call
    if (username && password) {
      this.isAuthenticatedSubject.next(true);
      this.currentUserSubject.next(username);
      return true;
    }
    return false;
  }

  logout(): void {
    this.isAuthenticatedSubject.next(false);
    this.currentUserSubject.next(null);
  }

  register(username: string, password: string, email: string): boolean {
    // Mock registration - replace with actual API call
    if (username && password && email) {
      return true;
    }
    return false;
  }
}