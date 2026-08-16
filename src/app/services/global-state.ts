import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface UserSession {
  email: string | null;
  role: 'admin' | 'student' | null;
  isAuthenticated: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class GlobalState {
  // 1. Global Loading State (Can be tied to a progress bar later)
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.loadingSubject.asObservable();

  // 2. Global User Session State
  private sessionSubject = new BehaviorSubject<UserSession>({
    email: null,
    role: null,
    isAuthenticated: false,
  });
  public session$ = this.sessionSubject.asObservable();

  constructor() {}

  // Methods to manipulate the state from anywhere in the app
  setLoading(isLoading: boolean) {
    this.loadingSubject.next(isLoading);
  }

  setSession(email: string, role: 'admin' | 'student') {
    this.sessionSubject.next({
      email,
      role,
      isAuthenticated: true,
    });
  }

  clearSession() {
    this.sessionSubject.next({
      email: null,
      role: null,
      isAuthenticated: false,
    });
  }

  // Quick synchronous check if needed
  get currentSession() {
    return this.sessionSubject.getValue();
  }
}
