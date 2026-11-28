import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-admin-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-black text-white tracking-tight">⚙️ Admin Dashboard - User Management</h2>
          <p class="text-sm text-slate-400 mt-1">Manage all registered users (parents, teachers, kindergarten owners, admins).</p>
        </div>
        <span class="bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs px-4 py-2 rounded-xl font-bold">Total Users: {{ dataService.users().length }}</span>
      </div>

      <div class="bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-800 overflow-hidden">
        <div class="p-5 bg-slate-950/60 border-b border-slate-800 font-bold text-slate-200 text-sm uppercase tracking-wider">Registered Users List</div>
        <div class="divide-y divide-slate-800/80">
          @for (u of dataService.users(); track u.id) {
            <div class="p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-800/40 transition">
              <div>
                <div class="flex items-center gap-3">
                  <h4 class="font-bold text-white text-base">{{ u.name }}</h4>
                  <span class="text-[11px] uppercase px-2.5 py-1 rounded-lg font-extrabold tracking-wider border shadow-sm"
                        [class.bg-purple-500/20]="u.role === 'admin'"
                        [class.border-purple-500/30]="u.role === 'admin'"
                        [class.text-purple-300]="u.role === 'admin'"
                        [class.bg-blue-500/20]="u.role === 'owner'"
                        [class.border-blue-500/30]="u.role === 'owner'"
                        [class.text-blue-300]="u.role === 'owner'"
                        [class.bg-amber-500/20]="u.role === 'teacher'"
                        [class.border-amber-500/30]="u.role === 'teacher'"
                        [class.text-amber-300]="u.role === 'teacher'"
                        [class.bg-emerald-500/20]="u.role === 'parent'"
                        [class.border-emerald-500/30]="u.role === 'parent'"
                        [class.text-emerald-300]="u.role === 'parent'">
                    {{ u.role }}
                  </span>
                </div>
                <p class="text-xs text-slate-400 mt-1.5 flex items-center gap-2 font-medium">✉️ {{ u.email }} | 📍 Region: {{ u.region || 'N/A' }} @if(u.childName) { | Child: {{ u.childName }} }</p>
              </div>
              <div class="flex items-center gap-3">
                <button (click)="dataService.deleteUser(u.id)" class="text-red-400 hover:text-red-300 text-xs font-semibold px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition">Delete User</button>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class AdminTabComponent {
  dataService = inject(DataService);
}
