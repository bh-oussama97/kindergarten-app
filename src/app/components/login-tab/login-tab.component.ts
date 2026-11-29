import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DataService } from '../../services/data.service';
import { User } from '../../models/kindergarten.model';

@Component({
  selector: 'app-login-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-md mx-auto bg-slate-900/85 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl border border-slate-800 space-y-6 animate-fade-in">
      <div>
        <h2 class="text-2xl font-black text-white tracking-tight flex items-center gap-2"><span>🔐</span> Sign In to Portal</h2>
        <p class="text-sm text-slate-400 mt-1">Enter your credentials to securely access your role.</p>
      </div>

      @if (loginSuccessMsg) {
        <div class="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-2xl text-sm font-medium animate-pulse">{{ loginSuccessMsg }}</div>
      }
      @if (loginErrorMsg) {
        <div class="p-4 bg-red-500/20 border border-red-500/30 text-red-300 rounded-2xl text-sm font-medium">{{ loginErrorMsg }}</div>
      }

      <form (submit)="onLogin($event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Email Address</label>
          <input [(ngModel)]="loginEmail" name="loginEmail" type="email" placeholder="e.g. parent@kinder.com" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Password</label>
          <input [(ngModel)]="loginPassword" name="loginPassword" type="password" placeholder="••••••••" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-2xl shadow-xl shadow-indigo-600/30 transition-all duration-300 hover:scale-[1.02] active:scale-95">Sign In</button>
      </form>

      <div class="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 text-xs space-y-2">
        <p class="font-bold text-slate-300">Quick Demo Accounts:</p>
        <div class="grid grid-cols-2 gap-2 text-slate-400">
          <button (click)="quickFill('admin@kinder.com', 'hashedpassword')" class="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-purple-300 font-semibold">⚙️ Admin</button>
          <button (click)="quickFill('owner@kinder.com', 'hashedpassword')" class="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-blue-300 font-semibold">🏢 Owner</button>
          <button (click)="quickFill('teacher@kinder.com', 'hashedpassword')" class="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-300 font-semibold">👩‍🏫 Teacher</button>
          <button (click)="quickFill('parent@kinder.com', 'hashedpassword')" class="text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-300 font-semibold">👶 Parent</button>
        </div>
      </div>
    </div>
  `
})
export class LoginTabComponent {
  authService = inject(AuthService);
  dataService = inject(DataService);
  router = inject(Router);

  loginEmail = '';
  loginPassword = '';
  loginSuccessMsg = '';
  loginErrorMsg = '';

  quickFill(email: string, pass: string) {
    this.loginEmail = email;
    this.loginPassword = pass;
  }

  onLogin(event: Event) {
    event.preventDefault();
    if (!this.loginEmail || !this.loginPassword) return;

    this.authService.login({ email: this.loginEmail, password: this.loginPassword }).subscribe({
      next: (response) => {
        const loggedUser: User = response.user || {
          id: 'u_' + Date.now(),
          name: this.loginEmail.split('@')[0],
          email: this.loginEmail,
          role: this.loginEmail.includes('admin') ? 'admin' : this.loginEmail.includes('owner') ? 'owner' : this.loginEmail.includes('teacher') ? 'teacher' : 'parent',
          region: 'North District'
        };
        this.dataService.switchUser(loggedUser);
        this.loginSuccessMsg = 'Successfully logged in as ' + loggedUser.role.toUpperCase() + '! JWT token generated & secured.';
        this.loginErrorMsg = '';
        setTimeout(() => {
          this.loginSuccessMsg = '';
          this.router.navigate(['/home']);
        }, 1500);
      },
      error: (err) => {
        // Fallback for offline demo mode
        const matched = this.dataService.users().find(u => u.email === this.loginEmail);
        if (matched) {
          this.dataService.switchUser(matched);
          this.loginSuccessMsg = 'Logged in locally (API offline fallback) as ' + matched.role.toUpperCase() + '!';
          this.loginErrorMsg = '';
          setTimeout(() => {
            this.loginSuccessMsg = '';
            this.router.navigate(['/home']);
          }, 1500);
        } else {
          this.loginErrorMsg = err?.error?.message || 'Invalid email or password.';
          this.loginSuccessMsg = '';
        }
      }
    });
  }
}
