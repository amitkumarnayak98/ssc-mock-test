import { Routes } from '@angular/router';
import { Login } from './components//login/login';
import { SetupComponent } from './components/setup/setup.component';
import { QuizComponent } from './components/quiz/quiz.component';
import { ResultsComponent } from './components/results/results.component';
import { AdminDashboard } from './components/admin-dashboard/admin-dashboard';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'setup', component: SetupComponent },
  { path: 'quiz', component: QuizComponent },
  { path: 'results', component: ResultsComponent },
  // Add the admin route
  { path: 'admin-dashboard', component: AdminDashboard },
  { path: '**', redirectTo: '' }, // Redirect unknown URLs to home
];
