import { Component, input, output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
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
        <div class="flex items-center space-x-3.5 cursor-pointer group" (click)="activeTabChange.emit('home')">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-2xl shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300 animate-float">
            🧸
          </div>
          <div>
            <h1 class="text-xl font-black tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">Little Sprouts Kindergarten</h1>
            <p class="text-[11px] font-medium opacity-80 tracking-wide uppercase">Management & Parent Monitoring</p>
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

          <button (click)="activeTabChange.emit('calendar')"
                  [class.bg-indigo-600]="activeTab() === 'calendar'"
                  [class.text-white]="activeTab() === 'calendar'"
                  [class.shadow-lg]="activeTab() === 'calendar'"
                  [class.shadow-indigo-600/30]="activeTab() === 'calendar'"
                  [class.opacity-80]="activeTab() !== 'calendar'"
                  class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5"><span>📅</span> Schedule</button>

          @if (dataService.currentUser()) {
            <button (click)="activeTabChange.emit('payments')"
                    [class.bg-indigo-600]="activeTab() === 'payments'"
                    [class.text-white]="activeTab() === 'payments'"
                    [class.shadow-lg]="activeTab() === 'payments'"
                    [class.shadow-indigo-600/30]="activeTab() === 'payments'"
                    [class.opacity-80]="activeTab() !== 'payments'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5"><span>💳</span> Payments & Subscriptions</button>
          }

          @if (dataService.currentUser().role === 'owner') {
            <button (click)="activeTabChange.emit('post-kindergarten')"
                    [class.bg-gradient-to-r]="activeTab() === 'post-kindergarten'"
                    [class.from-indigo-600]="true"
                    [class.to-purple-600]="true"
                    [class.text-white]="activeTab() === 'post-kindergarten'"
                    [class.shadow-lg]="activeTab() === 'post-kindergarten'"
                    [class.opacity-90]="activeTab() !== 'post-kindergarten'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5 border border-indigo-500/40"><span>➕</span> Post</button>
          }

          @if (dataService.currentUser().role === 'admin') {
            <button (click)="activeTabChange.emit('admin')"
                    [class.bg-gradient-to-r]="activeTab() === 'admin'"
                    [class.from-purple-600]="true"
                    [class.to-pink-600]="true"
                    [class.text-white]="activeTab() === 'admin'"
                    [class.shadow-lg]="activeTab() === 'admin'"
                    [class.opacity-90]="activeTab() !== 'admin'"
                    class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5 border border-purple-500/40"><span>⚙️</span> Admin</button>
          }

          <button (click)="activeTabChange.emit('register')"
                  [class.bg-emerald-600]="activeTab() === 'register'"
                  [class.text-white]="activeTab() === 'register'"
                  [class.shadow-lg]="activeTab() === 'register'"
                  [class.shadow-emerald-600/30]="activeTab() === 'register'"
                  [class.opacity-90]="activeTab() !== 'register'"
                  class="px-3.5 py-2 rounded-xl transition-all duration-300 hover:opacity-100 flex items-center gap-1.5 border border-emerald-500/40"><span>📝</span> Register</button>
        </nav>

        <!-- User Switcher & Theme Selector -->
        <div class="flex items-center space-x-3">
          <div [ngClass]="{
                 'bg-slate-900 border-slate-700': dataService.currentTheme() === 'dark',
                 'bg-slate-100 border-slate-200': dataService.currentTheme() === 'light',
                 'bg-amber-900 border-amber-800 text-amber-100': dataService.currentTheme() === 'sunset',
                 'bg-emerald-900 border-emerald-800 text-emerald-100': dataService.currentTheme() === 'forest'
               }" class="flex items-center space-x-2 border px-3 py-2 rounded-xl text-xs shadow-inner">
            <span class="font-bold opacity-90">🎨 Theme:</span>
            <select [ngModel]="dataService.currentTheme()"
                    (ngModelChange)="dataService.setTheme($event)"
                    class="bg-transparent border-none outline-none font-medium cursor-pointer">
              <option value="dark" class="bg-slate-900 text-white">🌑 Dark Mode</option>
              <option value="light" class="bg-white text-slate-900">☀️ Light Mode</option>
              <option value="sunset" class="bg-amber-950 text-amber-100">🌅 Sunset Glow</option>
              <option value="forest" class="bg-emerald-950 text-emerald-100">🌲 Forest Sage</option>
            </select>
          </div>

          <div [ngClass]="{
                 'bg-slate-900 border-slate-700': dataService.currentTheme() === 'dark',
                 'bg-slate-100 border-slate-200': dataService.currentTheme() === 'light',
                 'bg-amber-900 border-amber-800 text-amber-100': dataService.currentTheme() === 'sunset',
                 'bg-emerald-900 border-emerald-800 text-emerald-100': dataService.currentTheme() === 'forest'
               }" class="flex items-center space-x-2 border px-3.5 py-2 rounded-xl text-xs shadow-inner">
            <span class="font-bold opacity-90">👤 Role:</span>
            <select [ngModel]="dataService.currentUser().id"
                    (ngModelChange)="onSwitchUser(dataService.users().find(u => u.id === $event)!)"
                    class="bg-transparent border-none outline-none font-medium cursor-pointer">
              @for (u of dataService.users(); track u.id) {
                <option [value]="u.id" [ngClass]="{
                  'bg-slate-900 text-white': dataService.currentTheme() === 'dark',
                  'bg-white text-slate-900': dataService.currentTheme() === 'light',
                  'bg-amber-950 text-amber-100': dataService.currentTheme() === 'sunset',
                  'bg-emerald-950 text-emerald-100': dataService.currentTheme() === 'forest'
                }">{{ u.name }} ({{ u.role }})</option>
              }
            </select>
          </div>
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent {
  activeTab = input.required<string>();
  activeTabChange = output<string>();
  dataService = inject(DataService);

  onSwitchUser(user: User) {
    this.dataService.switchUser(user);
  }
}
