import { Component, input, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/kindergarten.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <header [ngClass]="{
             'bg-slate-950/90 border-slate-800 text-white': dataService.currentTheme() === 'dark',
             'bg-white/90 border-slate-200 text-slate-800': dataService.currentTheme() === 'light',
             'bg-amber-950/90 border-amber-900 text-amber-100': dataService.currentTheme() === 'sunset',
             'bg-emerald-950/90 border-emerald-900 text-emerald-100': dataService.currentTheme() === 'forest'
           }" class="backdrop-blur-xl border-b sticky top-0 z-50 shadow-2xl transition-colors duration-500">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap justify-between items-center gap-4">
        <!-- Logo & Navigation Tabs on Left -->
        <div class="flex flex-wrap items-center gap-4 sm:gap-6">
          <div class="flex items-center space-x-3 cursor-pointer group" (click)="activeTabChange.emit('home')">
            <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-xl shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300 animate-float">
              🧸
            </div>
          </div>

          <!-- Navigation Tabs -->
          <nav class="flex flex-wrap items-center gap-1.5 sm:gap-2 text-sm font-semibold">
            <button (click)="activeTabChange.emit('home')"
                    [class.bg-indigo-600]="activeTab() === 'home'"
                    [class.text-white]="activeTab() === 'home'"
                    [class.shadow-lg]="activeTab() === 'home'"
                    [class.shadow-indigo-600/30]="activeTab() === 'home'"
                    [class.opacity-80]="activeTab() !== 'home'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100">Home</button>

            <button (click)="activeTabChange.emit('map')"
                    [class.bg-indigo-600]="activeTab() === 'map'"
                    [class.text-white]="activeTab() === 'map'"
                    [class.shadow-lg]="activeTab() === 'map'"
                    [class.shadow-indigo-600/30]="activeTab() === 'map'"
                    [class.opacity-80]="activeTab() !== 'map'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5"><span>📍</span> Map</button>

            <button *ngIf="dataService.currentUser()"
                    (click)="activeTabChange.emit('calendar')"
                    [class.bg-indigo-600]="activeTab() === 'calendar'"
                    [class.text-white]="activeTab() === 'calendar'"
                    [class.shadow-lg]="activeTab() === 'calendar'"
                    [class.shadow-indigo-600/30]="activeTab() === 'calendar'"
                    [class.opacity-80]="activeTab() !== 'calendar'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5"><span>📅</span> Schedule</button>

            <button *ngIf="dataService.currentUser()"
                    (click)="activeTabChange.emit('payments')"
                    [class.bg-indigo-600]="activeTab() === 'payments'"
                    [class.text-white]="activeTab() === 'payments'"
                    [class.shadow-lg]="activeTab() === 'payments'"
                    [class.shadow-indigo-600/30]="activeTab() === 'payments'"
                    [class.opacity-80]="activeTab() !== 'payments'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5"><span>💳</span> Subscriptions</button>

            <button (click)="activeTabChange.emit('clubs')"
                    [class.bg-indigo-600]="activeTab() === 'clubs'"
                    [class.text-white]="activeTab() === 'clubs'"
                    [class.shadow-lg]="activeTab() === 'clubs'"
                    [class.shadow-indigo-600/30]="activeTab() === 'clubs'"
                    [class.opacity-80]="activeTab() !== 'clubs'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5"><span>🎨</span> Clubs & Events</button>

            @if (dataService.currentUser() && dataService.currentUser()?.role === 'owner') {
              <button (click)="activeTabChange.emit('post-kindergarten')"
                      [class.bg-gradient-to-r]="activeTab() === 'post-kindergarten'"
                      [class.from-indigo-600]="true"
                      [class.to-purple-600]="true"
                      [class.text-white]="activeTab() === 'post-kindergarten'"
                      [class.shadow-lg]="activeTab() === 'post-kindergarten'"
                      [class.opacity-90]="activeTab() !== 'post-kindergarten'"
                      class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5 border border-indigo-500/40"><span>➕</span> Post</button>
            }

            @if (dataService.currentUser() && dataService.currentUser()?.role === 'admin') {
              <button (click)="activeTabChange.emit('users')"
                      [class.bg-gradient-to-r]="activeTab() === 'users'"
                      [class.from-purple-600]="true"
                      [class.to-pink-600]="true"
                      [class.text-white]="activeTab() === 'users'"
                      [class.shadow-lg]="activeTab() === 'users'"
                      [class.opacity-90]="activeTab() !== 'users'"
                      class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5 border border-purple-500/40"><span>👥</span> Users</button>
            }
          </nav>
        </div>

        <!-- Authentication / User Actions on Right -->
        <div class="flex items-center space-x-3">
          @if (!authService.token()) {
            <button (click)="activeTabChange.emit('login')"
                    [class.bg-indigo-600]="activeTab() === 'login'"
                    [class.text-white]="activeTab() === 'login'"
                    [class.shadow-lg]="activeTab() === 'login'"
                    [class.shadow-indigo-600/30]="activeTab() === 'login'"
                    [class.opacity-90]="activeTab() !== 'login'"
                    class="px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:opacity-100 flex items-center gap-1.5 border border-indigo-500/40"><span>🔐</span> Login</button>

            <button (click)="activeTabChange.emit('register')"
                    [class.bg-emerald-600]="activeTab() === 'register'"
                    [class.text-white]="activeTab() === 'register'"
                    [class.shadow-lg]="activeTab() === 'register'"
                    [class.shadow-emerald-600/30]="activeTab() === 'register'"
                    [class.opacity-90]="activeTab() !== 'register'"
                    class="px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:opacity-100 flex items-center gap-1.5 border border-emerald-500/40"><span>📝</span> Register</button>
          } @else {
            <div class="flex items-center space-x-2 bg-indigo-950/70 border border-indigo-800/60 px-3.5 py-2 rounded-xl text-xs">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span class="font-bold text-indigo-200">{{ dataService.currentUser()?.name || 'User' }}</span>
              <button (click)="onLogout()" class="ml-2 px-3 py-1 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 font-bold hover:bg-red-500/30 transition">Logout</button>
            </div>
          }
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent {
  activeTab = input.required<string>();
  activeTabChange = output<string>();
  dataService = inject(DataService);
  authService = inject(AuthService);
  router = inject(Router);

  onSwitchUser(user: User) {
    this.dataService.switchUser(user);
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
