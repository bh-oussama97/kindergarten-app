import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterOutlet, Router } from '@angular/router';
import { DataService } from './services/data.service';
import { HeaderComponent } from './components/header/header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterOutlet,
    HeaderComponent
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  dataService = inject(DataService);
  router = inject(Router);

  // Helper method used by Header component to change route via router
  setActiveTab(tab: string) {
    this.router.navigate([tab === 'home' ? '/' : tab]);
  }

  // Active tab getter for header styling based on current url
  activeTab(): string {
    const url = this.router.url;
    if (url.includes('map')) return 'map';
    if (url.includes('calendar')) return 'calendar';
    if (url.includes('payments')) return 'payments';
    if (url.includes('clubs')) return 'clubs';
    if (url.includes('post-kindergarten')) return 'post-kindergarten';
    if (url.includes('users')) return 'users';
    if (url.includes('register')) return 'register';
    if (url.includes('login')) return 'login';
    return 'home';
  }
}
