import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { HomeTabComponent } from './components/home-tab/home-tab.component';
import { MapTabComponent } from './components/map-tab/map-tab.component';
import { CalendarTabComponent } from './components/calendar-tab/calendar-tab.component';
import { PaymentsTabComponent } from './components/payments-tab/payments-tab.component';
import { ClubsEventsTabComponent } from './components/clubs-events-tab/clubs-events-tab.component';
import { PostKindergartenTabComponent } from './components/post-kindergarten-tab/post-kindergarten-tab.component';
import { AdminTabComponent } from './components/admin-tab/admin-tab.component';
import { RegisterTabComponent } from './components/register-tab/register-tab.component';
import { LoginTabComponent } from './components/login-tab/login-tab.component';
import { AuthService } from './services/auth.service';

// Role Guard function using CurrentUser from localStorage / AuthService
const roleGuard = (allowedRoles: string[]) => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const user = authService.getCurrentUser();
    if (user && allowedRoles.includes(user.role)) {
      return true;
    }
    return router.parseUrl('/home');
  };
};

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeTabComponent },
  { path: 'map', component: MapTabComponent },
  {
    path: 'calendar',
    component: CalendarTabComponent,
    canActivate: [roleGuard(['teacher', 'parent', 'admin', 'owner'])]
  },
  {
    path: 'payments',
    component: PaymentsTabComponent,
    canActivate: [roleGuard(['parent', 'owner', 'admin'])]
  },
  {
    path: 'clubs',
    component: ClubsEventsTabComponent
  },
  {
    path: 'post-kindergarten',
    component: PostKindergartenTabComponent,
    canActivate: [roleGuard(['owner', 'admin'])]
  },
  {
    path: 'users',
    component: AdminTabComponent,
    canActivate: [roleGuard(['admin'])]
  },
  { path: 'login', component: LoginTabComponent },
  { path: 'register', component: RegisterTabComponent },
  { path: '**', redirectTo: 'home' }
];
