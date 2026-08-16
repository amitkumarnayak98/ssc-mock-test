import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../environments/environment';

import { initializeApp, getApps, getApp } from 'firebase/app';
// Add createUserWithEmailAndPassword to the import!
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  Auth,
} from 'firebase/auth';
import { GlobalState } from '../../services/global-state';
import { AuthBff } from '../../services/auth-bff';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule], // Required for input fields
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  email = '';
  password = '';
  isLoginMode = true;

  // Create a variable to hold the auth instance securely
  private auth!: Auth;

  // Add these two variables
  isServerAwake = false;
  serverStatusMessage = 'Waking up secure server... Please wait.';

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private authBff: AuthBff, // Inject BFF Service
    private globalState: GlobalState, // Inject Global State
  ) {}

  ngOnInit() {
    // 1. HARDCODED CONFIGURATION
    // const firebaseConfig = {
    // apiKey: 'AIzaSyCZku9wdH2evoMTlTNQtDM58vdMyfQtz7M',
    // authDomain: 'ssc-mock-portal.firebaseapp.com',
    // databaseURL: 'https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app',
    // projectId: 'ssc-mock-portal',
    // storageBucket: 'ssc-mock-portal.firebasestorage.app',
    // messagingSenderId: '783902498425',
    // appId: '1:783902498425:web:6efab1a71303ad2f75bea8',
    // };

    // 2. Safely initialize Firebase only if it hasn't been initialized yet
    const app = getApps().length === 0 ? initializeApp(environment.firebaseConfig) : getApp();
    this.auth = getAuth(app);

    // THE AUTO-WAKE PING
    // This silently hits the BFF. If it's asleep on Render, this will hang for ~30 seconds,
    // then successfully return, letting us enable the login button!
    this.authBff.pingServer().subscribe({
      next: (res: any) => {
        this.isServerAwake = true;
        this.serverStatusMessage = 'Server Online!';
      },
      error: (err) => {
        console.error(err);
        this.serverStatusMessage = 'Server offline. Please refresh the page.';
      },
    });
  }

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
  }

  submitForm() {
    if (!this.email.trim() || !this.password.trim()) {
      this.toastr.warning('Please enter both email and password.');
      return;
    }

    this.globalState.setLoading(true); // Turn on global loading

    if (this.isLoginMode) {
      // SIGN IN
      signInWithEmailAndPassword(this.auth, this.email, this.password)
        .then(async (userCredential) => {
          // 2. Get the raw token
          const idToken = await userCredential.user.getIdToken();

          this.authBff.establishSecureSession(idToken, userCredential.user.email!).subscribe({
            next: () => {
              this.globalState.setLoading(false);
              this.toastr.success('Welcome back!');

              if (userCredential.user.email === 'admin@gmail.com') {
                // If it is the admin, send them to the data entry wizard
                this.router.navigate(['/admin-dashboard']);
              } else {
                // Otherwise, send regular students to the exam setup
                this.router.navigate(['/setup']);
              }
              // this.router.navigate(['/setup']);
            },
            error: (err) => {
              this.globalState.setLoading(false);
              this.toastr.error('Secure session failed to establish.');
              console.error(err);
            },
          });
        })
        .catch((error) => {
          this.globalState.setLoading(false);
          console.error('Login Error:', error);
          this.toastr.error('Invalid email or password.');
        });
    } else {
      // SIGN UP
      createUserWithEmailAndPassword(this.auth, this.email, this.password)
        .then(async (userCredential) => {
          const idToken = await userCredential.user.getIdToken();
          this.authBff.establishSecureSession(idToken, userCredential.user.email!).subscribe({
            next: () => {
              this.globalState.setLoading(false);
              this.toastr.success('Account created successfully!');
              this.router.navigate(['/setup']);
            },
          });
        })
        .catch((error) => {
          this.globalState.setLoading(false);
          console.error('Signup Error:', error);
          this.toastr.error(error.message.replace('Firebase: ', ''));
        });
    }
  }
}
