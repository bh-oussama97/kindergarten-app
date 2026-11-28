import { Routes } from '@angular/router';
import { HomeTabComponent } from './components/home-tab/home-tab.component';
import { MapTabComponent } from './components/map-tab/map-tab.component';
import { CalendarTabComponent } from './components/calendar-tab/calendar-tab.component';
import { PaymentsTabComponent } from './components/payments-tab/payments-tab.component';
import { PostKindergartenTabComponent } from './components/post-kindergarten-tab/post-kindergarten-tab.component';
import { AdminTabComponent } from './components/admin-tab/admin-tab.component';
import { RegisterTabComponent } from './components/register-tab/register-tab.component';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomeTabComponent },
  { path: 'map', component: MapTabComponent },
  { path: 'calendar', component: CalendarTabComponent },
  { path: 'payments', component: PaymentsTabComponent },
  { path: 'post-kindergarten', component: PostKindergartenTabComponent },
  { path: 'admin', component: AdminTabComponent },
  { path: 'register', component: RegisterTabComponent },
  { path: '**', redirectTo: 'home' }
];
