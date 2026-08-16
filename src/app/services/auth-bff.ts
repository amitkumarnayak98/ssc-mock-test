import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { GlobalState } from './global-state';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthBff {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private globalState: GlobalState,
  ) {}

  // Sends the Firebase ID Token to our BFF to get an HttpOnly Cookie back
  establishSecureSession(idToken: string, email: string) {
    return this.http.post(`${this.apiUrl}/login`, { idToken }, { withCredentials: true }).pipe(
      tap(() => {
        // Update the Global State so the whole app knows we are logged in!
        const role = email === 'admin@gmail.com' ? 'admin' : 'student';
        this.globalState.setSession(email, role);
      }),
    );
  }

  // Tells the BFF to destroy the cookie and wipes the Global State
  logout() {
    return this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).pipe(
      tap(() => {
        this.globalState.clearSession();
      }),
    );
  }

  // Pings the server to wake it up from "sleep mode" on free hosting tiers
  pingServer() {
    return this.http.get(`${this.apiUrl}/status`);
  }
}
