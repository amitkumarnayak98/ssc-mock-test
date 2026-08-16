import { Component, OnInit, ChangeDetectorRef, OnChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Admin, ExamMetadata } from '../../services/admin';
import { ToastrService } from 'ngx-toastr';
import { AuthBff } from '../../services/auth-bff';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit, OnChanges {
  metadata: ExamMetadata = { reasoning: 0, english: 0, maths: 0, general_studies: 0 };

  // 1. Add the loading flag (set to true by default)
  isLoading = true;

  // Sequence Logic
  subjects = [
    { id: 'reasoning', label: 'Reasoning' },
    { id: 'english', label: 'English' },
    { id: 'maths', label: 'Maths' },
    { id: 'general_studies', label: 'General Studies' },
  ];

  selectedSubject = '';
  targetVersion = 1;
  isWizardActive = false;
  x: any;
  // Question Wizard State
  currentQuestionNumber = 1;
  questionsArray: any[] = [];

  // Current Form Inputs
  currentQText = 'Q.1 What is the largest river in Odisha?'; // A familiar default example!
  optA = 'Mahanadi';
  optB = 'Brahmani';
  optC = 'Baitarani';
  optD = 'Subarnarekha';
  correctAnswer = 'A'; // Dropdown binds to A, B, C, or D
  explanationText = 'The Mahanadi is the largest river in Odisha and the 6th largest in India.';
  imageUrl = '';
  private heartbeatSub: Subscription | null = null; // <-- 2. Track the heartbeat

  constructor(
    private adminService: Admin,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef, // <-- Add this line right here
    private authBff: AuthBff,
  ) {
    // this.loadMetadata();
    //  await this.adminService.getMetadata();
  }

  ngOnInit() {
    this.loadMetadata();

    // 4. THE HEARTBEAT: Ping the server every 10 minutes (600,000 milliseconds)
    // This prevents Render from going to sleep during long exams!
    this.heartbeatSub = interval(600000).subscribe(() => {
      this.authBff.pingServer().subscribe(); // Silently pings /api/status in the background
    });
  }

  ngOnChanges() {
    this.loadMetadata();
  }

  ngOnDestroy(): void {
    if (this.heartbeatSub) this.heartbeatSub.unsubscribe(); // <-- 5. Clean it up
  }

  async loadMetadata() {
    setTimeout(() => {
      // 2. Ensure loading is true when the call starts
      this.isLoading = true;
      this.adminService.getMetadata().subscribe({
        next: (data) => {
          this.metadata = data;
          console.log('Fetched Metadata: ', this.metadata);
          this.calculateNextTarget();
          // 3. Turn off the loader once data arrives!
          this.isLoading = false;
          this.cdr.detectChanges(); // <-- Forces HTML to hide the spinner!
        },
        error: (err) => {
          console.error('Firebase Error: ', err); // This prints the exact error to F12 just in case
          this.toastr.error('Failed to load version tracker.');
          // Turn off the loader even if there is an error so it doesn't spin forever
          this.isLoading = false;
          this.cdr.detectChanges(); // <-- Forces HTML to hide the spinner on error too!
        },
      });
    }, 1000); // 1-second delay to simulate loading
  }

  calculateNextTarget() {
    if (!this.metadata) return;

    // Find the lowest version among the four subjects to keep sets balanced
    const versions = [
      this.metadata.reasoning,
      this.metadata.english,
      this.metadata.maths,
      this.metadata.general_studies,
    ];

    const minVersion = Math.min(...versions);

    // If they are all equal (e.g., all are 1), we are starting a fresh set (Version 2)
    const allEqual = versions.every((v) => v === minVersion);
    this.targetVersion = allEqual ? minVersion + 1 : minVersion;

    // Auto-select the first subject that needs to be updated to the target version
    for (let sub of this.subjects) {
      if ((this.metadata as any)[sub.id] < this.targetVersion) {
        this.selectedSubject = sub.id;
        break;
      }
    }

    // Fallback if everything is perfectly synced
    if (!this.selectedSubject) {
      this.selectedSubject = 'reasoning';
    }
  }

  startWizard() {
    this.isWizardActive = true;
    this.currentQuestionNumber = 1;
    this.questionsArray = [];
    this.clearForm();
  }

  nextQuestion() {
    // 1. Build the JSON structure for the current question
    const qPayload = {
      text: this.currentQText,
      type: 'radio',
      instruction: 'Select the single correct option.',
      options: [
        { text: `(A) ${this.optA}`, correct: this.correctAnswer === 'A' },
        { text: `(B) ${this.optB}`, correct: this.correctAnswer === 'B' },
        { text: `(C) ${this.optC}`, correct: this.correctAnswer === 'C' },
        { text: `(D) ${this.optD}`, correct: this.correctAnswer === 'D' },
      ],
      explanation: this.explanationText,
      imageUrl: this.imageUrl,
    };

    // 2. Push it to our array
    this.questionsArray.push(qPayload);

    // 3. Move to the next question or trigger submit
    if (this.currentQuestionNumber === 25) {
      this.submitExamSet();
    } else {
      this.currentQuestionNumber++;
      this.clearForm();
      this.currentQText = `Q.${this.currentQuestionNumber} `; // Pre-fill the next Q number
      this.toastr.success(`Saved Question ${this.currentQuestionNumber - 1}`);
    }
  }

  clearForm() {
    this.optA = '';
    this.optB = '';
    this.optC = '';
    this.optD = '';
    this.correctAnswer = 'A';
    this.explanationText = '';
    this.imageUrl = '';
  }

  submitExamSet() {
    const fullExamPayload = {
      title: this.subjects.find((s) => s.id === this.selectedSubject)?.label,
      questions: this.questionsArray,
    };

    this.adminService
      .saveExamSet(this.selectedSubject, this.targetVersion, fullExamPayload)
      .subscribe({
        next: () => {
          // Update the metadata tracker
          if (this.metadata) {
            (this.metadata as any)[this.selectedSubject] = this.targetVersion;
            this.adminService.updateMetadata(this.metadata).subscribe(() => {
              this.toastr.success(
                `${fullExamPayload.title} Version ${this.targetVersion} published!`,
              );
              this.isWizardActive = false;
              this.calculateNextTarget(); // Recalculate for the next subject!
            });
          }
        },
        error: (err) => {
          this.toastr.error('Failed to save exam to database.');
          console.error(err);
        },
      });
  }
}
