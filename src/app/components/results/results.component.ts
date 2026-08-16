import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ExamService } from '../../services/exam.service';
import { getAuth, signOut } from 'firebase/auth';
import { ToastrService } from 'ngx-toastr';
import { AuthBff } from '../../services/auth-bff';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './results.component.html',
  styleUrls: ['./results.component.css'],
})
export class ResultsComponent implements OnInit {
  sectionResults: any[] = [];
  grandTotalScore: number = 0;

  constructor(
    public examService: ExamService,
    private router: Router,
    private toastr: ToastrService,
    private authBff: AuthBff,
  ) {}

  ngOnInit(): void {
    // Safety check: if user refreshes the page directly on /results, send them home
    if (this.examService.examSections.length === 0) {
      this.router.navigate(['/']);
      return;
    }

    this.calculateResults();
  }

  calculateResults() {
    let grandTotalCorrect = 0;
    let grandTotalQuestions = 0;

    this.sectionResults = this.examService.examSections.map((sec) => {
      let secAttempted = 0;
      let secCorrect = 0;
      let secWrong = 0;

      sec.userState.forEach((state: any) => {
        if (state.selections.length > 0) {
          secAttempted++;
          if (state.isCorrect) {
            secCorrect++;
            grandTotalCorrect++;
          } else {
            secWrong++;
          }
        }
      });

      grandTotalQuestions += sec.questions.length;
      const scorePerc =
        sec.questions.length > 0 ? Math.round((secCorrect / sec.questions.length) * 100) : 0;

      return {
        title: sec.title,
        attempted: secAttempted,
        total: sec.questions.length,
        correct: secCorrect,
        wrong: secWrong,
        score: scorePerc,
      };
    });

    this.grandTotalScore =
      grandTotalQuestions > 0 ? Math.round((grandTotalCorrect / grandTotalQuestions) * 100) : 0;
  }

  reviewAnswers() {
    this.examService.isReviewMode = true;
    this.examService.switchSection(0);
    this.router.navigate(['/quiz']);
  }

  returnHome() {
    // A full window reload ensures all memory state is cleanly wiped
    window.location.href = '/';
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

    // signOut(auth).then(() => {
    //   // Firebase successfully destroyed the session tokens
    //   this.toastr.info('You have securely logged out.');
    //   this.router.navigate(['/']); // Route them back to the Login screen
    // }).catch((error) => {
    //   console.error("Logout error:", error);
    //   this.toastr.error('An error occurred while logging out.');
    // });
  }
}
