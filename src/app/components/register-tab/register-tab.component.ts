import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/kindergarten.model';

@Component({
  selector: 'app-register-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-md mx-auto bg-slate-900/85 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl border border-slate-800 space-y-6 animate-fade-in">
      <div>
        <h2 class="text-2xl font-black text-white tracking-tight flex items-center gap-2"><span>📝</span> Register New Account</h2>
        <p class="text-sm text-slate-400 mt-1">Sign up as a Parent, Teacher, or Kindergarten Owner.</p>
      </div>

      @if (regSuccessMsg) {
        <div class="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-2xl text-sm font-medium animate-pulse">{{ regSuccessMsg }}</div>
      }
      @if (regErrorMsg) {
        <div class="p-4 bg-red-500/20 border border-red-500/30 text-red-300 rounded-2xl text-sm font-medium">{{ regErrorMsg }}</div>
      }

      <form (submit)="onRegister($event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Full Name</label>
          <input [(ngModel)]="regName" name="regName" type="text" placeholder="e.g. Sarah Jenkins" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Email Address</label>
          <input [(ngModel)]="regEmail" name="regEmail" type="email" placeholder="e.g. sarah@example.com" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Password</label>
          <input [(ngModel)]="regPassword" name="regPassword" type="password" placeholder="••••••••" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Register As</label>
          <select [(ngModel)]="regRole" name="regRole" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="parent">Parent</option>
            <option value="teacher">Teacher</option>
            <option value="owner">Kindergarten Owner</option>
          </select>
        </div>

        @if (regRole === 'parent') {
          <div>
            <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Child's Name</label>
            <input [(ngModel)]="regChildName" name="regChildName" type="text" placeholder="e.g. Tommy Jenkins" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
          </div>
        }

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Region</label>
          <select [(ngModel)]="regRegion" name="regRegion" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            <option value="North District">North District</option>
            <option value="East Suburbs">East Suburbs</option>
            <option value="Downtown">Downtown</option>
          </select>
        </div>

        <button type="submit" class="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3.5 rounded-2xl shadow-xl shadow-emerald-600/30 transition-all duration-300 hover:scale-[1.02] active:scale-95">Create Account & Login</button>
      </form>
    </div>
  `
})
export class RegisterTabComponent {
  dataService = inject(DataService);
  authService = inject(AuthService);
  router = inject(Router);

  regName = '';
  regEmail = '';
  regPassword = '';
  regRole: 'parent' | 'teacher' | 'owner' = 'parent';
  regRegion = 'North District';
  regChildName = '';
  regSuccessMsg = '';
  regErrorMsg = '';

  onRegister(event: Event) {
    event.preventDefault();
    if (!this.regName || !this.regEmail || !this.regPassword) return;

    this.authService.register({
      name: this.regName,
      email: this.regEmail,
      password: this.regPassword,
      role: this.regRole,
      region: this.regRegion,
      childName: this.regRole === 'parent' ? this.regChildName : undefined
    }).subscribe({
      next: (response) => {
        const newUser: User = response.user || {
          id: 'u_' + Date.now(),
          name: this.regName,
          email: this.regEmail,
          role: this.regRole,
          region: this.regRegion,
          childName: this.regRole === 'parent' ? this.regChildName : undefined,
          subscriptionStatus: this.regRole === 'owner' ? 'active' : undefined
        };
        this.dataService.addUser(newUser);
        this.dataService.switchUser(newUser);
        this.regSuccessMsg = 'Successfully registered and logged in as ' + this.regRole.toUpperCase() + '!';
        this.regErrorMsg = '';
        setTimeout(() => {
          this.regSuccessMsg = '';
          this.router.navigate(['/home']);
        }, 1500);
      },
      error: (err) => {
        // Fallback to local storage if API is offline
        const newUser: User = {
          id: 'u_' + Date.now(),
          name: this.regName,
          email: this.regEmail,
          role: this.regRole,
          region: this.regRegion,
          childName: this.regRole === 'parent' ? this.regChildName : undefined,
          subscriptionStatus: this.regRole === 'owner' ? 'active' : undefined
        };
        this.dataService.addUser(newUser);
        this.dataService.switchUser(newUser);
        this.regSuccessMsg = 'Registered locally (API offline fallback) as ' + this.regRole.toUpperCase() + '!';
        this.regErrorMsg = '';
        setTimeout(() => {
          this.regSuccessMsg = '';
          this.router.navigate(['/home']);
        }, 1500);
      }
    });
  }
}
