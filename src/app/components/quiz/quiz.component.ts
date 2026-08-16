import { Component, HostListener, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExamService } from '../../services/exam.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription, interval } from 'rxjs';
import { AuthBff } from '../../services/auth-bff';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quiz.component.html',
  styleUrls: ['./quiz.component.css'],
})
export class QuizComponent implements OnInit, OnDestroy {
  private uiTimerSub: Subscription | null = null;
  private heartbeatSub: Subscription | null = null; // <-- 2. Track the heartbeat

  constructor(
    public examService: ExamService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef, // <-- Injected here
    private authBff: AuthBff, // <-- 3. Inject it
  ) {}

  ngOnInit(): void {
    // Force the UI to manually refresh every second to keep the timer smooth
    this.uiTimerSub = interval(1000).subscribe(() => {
      this.cdr.detectChanges(); // <-- Forces Angular to repaint the screen every second!
    });

    // 4. THE HEARTBEAT: Ping the server every 10 minutes (600,000 milliseconds)
    // This prevents Render from going to sleep during long exams!
    this.heartbeatSub = interval(600000).subscribe(() => {
      this.authBff.pingServer().subscribe(); // Silently pings /api/status in the background
    });
  }

  ngOnDestroy(): void {
    if (this.uiTimerSub) {
      this.uiTimerSub.unsubscribe();
    }

    if (this.heartbeatSub) this.heartbeatSub.unsubscribe(); // <-- 5. Clean it up
  }

  @HostListener('window:beforeunload', ['$event'])
  unloadNotification($event: any) {
    if (!this.examService.isReviewMode) {
      $event.preventDefault();
      $event.returnValue = true;
    }
  }

  getAttemptedCount(sec: any): number {
    return sec.userState.filter((st: any) => st.selections.length > 0).length;
  }

  getPendingCount(sec: any): number {
    return sec.questions.length - this.getAttemptedCount(sec);
  }

  get activeSection() {
    return this.examService.examSections[this.examService.currentSectionIdx];
  }
  get activeQuestion() {
    return this.activeSection.questions[this.examService.currentQuestionIdx];
  }
  get activeState() {
    return this.activeSection.userState[this.examService.currentQuestionIdx];
  }

  get formattedTime() {
    const s = this.activeSection ? this.activeSection.timeRemaining : 0;
    const m = Math.floor(s / 60)
      .toString()
      .padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  get isHalfTimePassed() {
    return this.examService.globalTimeElapsed >= this.examService.totalAllocatedTime / 2;
  }

  toggleOption(index: number, type: string) {
    if (this.activeState.submitted || this.activeSection.locked) return;

    if (type === 'radio') {
      this.activeState.selections = [index];
    } else {
      const selections = this.activeState.selections;
      const maxAllowed = this.activeQuestion.options.filter((o: any) => o.correct).length;

      if (selections.includes(index)) {
        this.activeState.selections = selections.filter((i: number) => i !== index);
      } else if (selections.length < maxAllowed) {
        this.activeState.selections.push(index);
      } else {
        this.toastr.info(`You can only select ${maxAllowed} option(s).`);
      }
    }
  }

  submitEarly() {
    if (confirm('Are you sure you want to submit the entire exam?')) {
      this.toastr.success('Exam Submitted Successfully!');
      this.examService.submitExam();
    }
  }
}
