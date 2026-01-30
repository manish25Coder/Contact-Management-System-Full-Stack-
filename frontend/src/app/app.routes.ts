import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './guards/auth-guard';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { ContactListComponent } from './components/contact-list/contact-list';
import { pendingChangesGuard } from './guards/pending-changes-guard';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'contacts', component: ContactListComponent, canActivate: [authGuard],canDeactivate: [pendingChangesGuard] },
  { path: 'admin', component: AdminDashboardComponent, canActivate: [authGuard, adminGuard]},
  { path: '**', redirectTo: '/login' },
  
];