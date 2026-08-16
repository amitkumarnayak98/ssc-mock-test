import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
// import { forkJoin } from 'rxjs';
import { getAuth } from 'firebase/auth';
import { forkJoin, interval, Subscription, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ExamService {
  examSections: any[] = [];
  currentSectionIdx = 0;
  currentQuestionIdx = 0;

  totalAllocatedTime = 0;
  globalTimeElapsed = 0;
  timerInterval: any;
  isReviewMode = false;

  examStartTime: number = 0;
  sectionEndTime: number = 0;
  timerSub: Subscription | null = null;

  // Point to our secure local BFF
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private router: Router,
    private toastr: ToastrService,
  ) {}

  // --- UPDATED SECURE FETCH LOGIC ---
  fetchExamData(setId: string, timePerSectionSeconds: number) {
    // A single, secure request to the BFF. The cookie handles the authentication!
    this.http.get<any>(`${this.apiUrl}/exam-set/${setId}`, { withCredentials: true }).subscribe({
      next: (data: any) => {
        this.examSections = [
          this.initSection('reasoning', 'Reasoning', data.reasoning, timePerSectionSeconds),
          this.initSection('english', 'English', data.english, timePerSectionSeconds),
          this.initSection('maths', 'Maths', data.maths, timePerSectionSeconds),
          this.initSection('gs', 'General Studies', data.gs, timePerSectionSeconds),
        ];

        this.totalAllocatedTime = this.examSections.length * timePerSectionSeconds;
        this.globalTimeElapsed = 0;
        this.currentSectionIdx = 0;
        this.currentQuestionIdx = 0;
        this.isReviewMode = false;

        this.router.navigate(['/quiz']);
        this.startTimer();
        this.initHistoryGuard();
      },
      error: (err) => {
        console.error('Data Fetch Error:', err);
        // If the cookie is missing or expired, the BFF sends a 401 Unauthorized
        if (err.status === 401) {
          this.toastr.error('Session expired. Please log in again.');
          this.router.navigate(['/']);
        } else {
          this.toastr.error('Failed to load secure exam data.');
        }
      },
    });
  }

  initHistoryGuard() {
    history.pushState(null, '', location.href);
    window.onpopstate = () => {
      if (!this.isReviewMode) {
        history.pushState(null, '', location.href);
        if (confirm('Are you sure you want to abandon the exam? All progress will be lost.')) {
          window.onpopstate = null;
          this.router.navigate(['/setup']);
        }
      }
    };
  }

  private initSection(id: string, title: string, data: any, timeLimit: number) {
    return {
      id,
      title: data.title || title,
      questions: data.questions || [], // Failsafe in case a section is completely empty
      timeRemaining: timeLimit,
      locked: false,
      userState: (data.questions || []).map(() => ({
        submitted: false,
        isCorrect: false,
        selections: [],
      })),
    };
  }

  startTimer() {
    if (this.timerSub) {
      this.timerSub.unsubscribe();
    }

    if (this.examStartTime === 0) {
      this.examStartTime = Date.now();
    }

    this.sectionEndTime =
      Date.now() + this.examSections[this.currentSectionIdx].timeRemaining * 1000;

    this.timerSub = interval(1000).subscribe(() => {
      if (this.isReviewMode) {
        this.timerSub?.unsubscribe();
        return;
      }

      const currentTime = Date.now();
      let sec = this.examSections[this.currentSectionIdx];

      this.globalTimeElapsed = Math.round((currentTime - this.examStartTime) / 1000);
      let secondsLeft = Math.round((this.sectionEndTime - currentTime) / 1000);

      if (secondsLeft > 0) {
        sec.timeRemaining = secondsLeft;
      } else {
        sec.timeRemaining = 0;
        sec.locked = true;

        let nextIdx = this.examSections.findIndex((s) => !s.locked && s.timeRemaining > 0);

        if (nextIdx !== -1) {
          this.toastr.warning(`Time is up for ${sec.title}! Moving to next section.`);
          this.switchSection(nextIdx);
          this.sectionEndTime =
            Date.now() + this.examSections[this.currentSectionIdx].timeRemaining * 1000;
        } else {
          this.timerSub?.unsubscribe();
          this.toastr.error('Time is up! Submitting exam automatically.');
          this.submitExam();
        }
      }
    });
  }

  switchSection(index: number) {
    this.currentSectionIdx = index;
    this.currentQuestionIdx = 0;
  }

  submitExam() {
    clearInterval(this.timerInterval);
    this.isReviewMode = true;

    this.examSections.forEach((sec) => {
      sec.locked = true;
      sec.userState.forEach((state: any, index: number) => {
        state.submitted = true;
        const q = sec.questions[index];
        if (state.selections.length > 0) {
          let allCorrect = true;
          let noWrong = true;
          q.options.forEach((opt: any, optIdx: number) => {
            const isChecked = state.selections.includes(optIdx);
            if (opt.correct && !isChecked) allCorrect = false;
            if (!opt.correct && isChecked) noWrong = false;
          });
          state.isCorrect = allCorrect && noWrong;
        }
      });
    });

    this.router.navigate(['/results']);
  }
  // examSections: any[] = [];
  // currentSectionIdx = 0;
  // currentQuestionIdx = 0;

  // totalAllocatedTime = 0;
  // globalTimeElapsed = 0;
  // timerInterval: any;
  // isReviewMode = false;
  // // Add these three lines:
  // examStartTime: number = 0;
  // sectionEndTime: number = 0;
  // timerSub: Subscription | null = null;
  // private baseUrl = 'https://ssc-mock-portal-default-rtdb.asia-southeast1.firebasedatabase.app';

  // constructor(
  //   private http: HttpClient,
  //   private router: Router,
  //   private toastr: ToastrService,
  // ) {}

  // // --- UPDATED SECURE FETCH LOGIC ---
  // fetchExamData(setId: string, timePerSectionSeconds: number) {
  //   const auth = getAuth();
  //   const user = auth.currentUser;

  //   if (!user) {
  //     this.toastr.error("Session expired or invalid. Please log in again.");
  //     this.router.navigate(['/']);
  //     return;
  //   }

  //   // 1. Get the JWT token automatically
  //   from(user.getIdToken()).pipe(
  //     switchMap((token) => {
  //       // 2. Append the token to the database API calls
  //       return forkJoin({
  //         reasoning: this.http.get(`${this.baseUrl}/reasoning${setId}.json?auth=${token}`),
  //         english: this.http.get(`${this.baseUrl}/english${setId}.json?auth=${token}`),
  //         maths: this.http.get(`${this.baseUrl}/maths${setId}.json?auth=${token}`),
  //         gs: this.http.get(`${this.baseUrl}/general_studies${setId}.json?auth=${token}`)
  //       });
  //     })
  //   ).subscribe({
  //     // 3. Keep all your original initialization logic!
  //     next: (data: any) => {
  //       this.examSections = [
  //         this.initSection('reasoning', 'Reasoning', data.reasoning, timePerSectionSeconds),
  //         this.initSection('english', 'English', data.english, timePerSectionSeconds),
  //         this.initSection('maths', 'Maths', data.maths, timePerSectionSeconds),
  //         this.initSection('gs', 'General Studies', data.gs, timePerSectionSeconds),
  //       ];

  //       this.totalAllocatedTime = this.examSections.length * timePerSectionSeconds;
  //       this.globalTimeElapsed = 0;
  //       this.currentSectionIdx = 0;
  //       this.currentQuestionIdx = 0;
  //       this.isReviewMode = false;

  //       this.router.navigate(['/quiz']);
  //       this.startTimer();
  //       this.initHistoryGuard();
  //     },
  //     error: (err) => {
  //       console.error("Data Fetch Error:", err);
  //       this.toastr.error('Failed to load secure exam data. Please check your connection or log in again.');
  //     },
  //   });
  // }

  // // Call this right after starting the exam to trap the back button safely
  // initHistoryGuard() {
  //   history.pushState(null, '', location.href);
  //   window.onpopstate = () => {
  //     if (!this.isReviewMode) {
  //       history.pushState(null, '', location.href);
  //       if (confirm("Are you sure you want to abandon the exam? All progress will be lost.")) {
  //         window.onpopstate = null; // Remove listener
  //         this.router.navigate(['/setup']);
  //       }
  //     }
  //   };
  // }

  // private initSection(id: string, title: string, data: any, timeLimit: number) {
  //   return {
  //     id,
  //     title: data.title || title,
  //     questions: data.questions,
  //     timeRemaining: timeLimit,
  //     locked: false,
  //     userState: data.questions.map(() => ({ submitted: false, isCorrect: false, selections: [] })),
  //   };
  // }

  // startTimer() {
  //   // 1. Clear any old timers
  //   if (this.timerSub) {
  //     this.timerSub.unsubscribe();
  //   }

  //   // 2. Record the exact real-world timestamp when the whole exam starts
  //   if (this.examStartTime === 0) {
  //     this.examStartTime = Date.now();
  //   }

  //   // 3. Set the target end time for the CURRENT section
  //   this.sectionEndTime =
  //     Date.now() + this.examSections[this.currentSectionIdx].timeRemaining * 1000;

  //   // 4. Use Angular's RxJS interval (Guarantees the UI updates every second)
  //   this.timerSub = interval(1000).subscribe(() => {
  //     if (this.isReviewMode) {
  //       this.timerSub?.unsubscribe();
  //       return;
  //     }

  //     const currentTime = Date.now();
  //     let sec = this.examSections[this.currentSectionIdx];

  //     // Calculate absolute times (immune to browser lagging!)
  //     this.globalTimeElapsed = Math.round((currentTime - this.examStartTime) / 1000);
  //     let secondsLeft = Math.round((this.sectionEndTime - currentTime) / 1000);

  //     if (secondsLeft > 0) {
  //       sec.timeRemaining = secondsLeft;
  //     } else {
  //       sec.timeRemaining = 0;
  //       sec.locked = true;

  //       let nextIdx = this.examSections.findIndex((s) => !s.locked && s.timeRemaining > 0);

  //       if (nextIdx !== -1) {
  //         this.toastr.warning(`Time is up for ${sec.title}! Moving to next section.`);
  //         this.switchSection(nextIdx);

  //         // Set the new target time for the next section
  //         this.sectionEndTime =
  //           Date.now() + this.examSections[this.currentSectionIdx].timeRemaining * 1000;
  //       } else {
  //         this.timerSub?.unsubscribe();
  //         this.toastr.error('Time is up! Submitting exam automatically.');
  //         this.submitExam();
  //       }
  //     }
  //   });
  // }

  // // --- THE MISSING METHOD ---
  // switchSection(index: number) {
  //   this.currentSectionIdx = index;
  //   this.currentQuestionIdx = 0;
  // }
  // // --------------------------

  // submitExam() {
  //   clearInterval(this.timerInterval);
  //   this.isReviewMode = true;

  //   this.examSections.forEach((sec) => {
  //     sec.locked = true;
  //     sec.userState.forEach((state: any, index: number) => {
  //       state.submitted = true;
  //       const q = sec.questions[index];
  //       if (state.selections.length > 0) {
  //         let allCorrect = true;
  //         let noWrong = true;
  //         q.options.forEach((opt: any, optIdx: number) => {
  //           const isChecked = state.selections.includes(optIdx);
  //           if (opt.correct && !isChecked) allCorrect = false;
  //           if (!opt.correct && isChecked) noWrong = false;
  //         });
  //         state.isCorrect = allCorrect && noWrong;
  //       }
  //     });
  //   });

  //   this.router.navigate(['/results']);
  // }
}
