import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExamService } from '../../services/exam.service';
// 1. Import Firebase Auth tools
import { getAuth, signOut } from 'firebase/auth';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthBff } from '../../services/auth-bff';
@Component({
  selector: 'app-setup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './setup.component.html',
  styleUrls: ['./setup.component.css'],
})
export class SetupComponent {
  setId: string = '1';
  timeInput: number = 20;

  constructor(
    private examService: ExamService,
    private router: Router,
    private toastr: ToastrService,
    private authBff: AuthBff,
  ) {}

  startExam() {
    const timeInSeconds = this.timeInput * 60;
    this.examService.fetchExamData(this.setId, timeInSeconds);
  }

  // 2. Add this logout method
  logout() {
    this.authBff.logout().subscribe({
      next: () => {
        this.toastr.info('You have securely logged out.');
        this.router.navigate(['/']); // Go to Login
      },
      error: (err) => {
        console.error('Logout error:', err);
        this.toastr.error('Failed to log out.');
      },
    });
    // const auth = getAuth();

    // signOut(auth)
    //   .then(() => {
    //     // Firebase successfully destroyed the session tokens
    //     this.toastr.info('You have securely logged out.');
    //     this.router.navigate(['/']); // Route them back to the Login screen
    //   })
    //   .catch((error) => {
    //     console.error('Logout error:', error);
    //     this.toastr.error('An error occurred while logging out.');
    //   });
  }
}
