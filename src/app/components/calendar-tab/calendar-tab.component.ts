import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { ScheduleItem } from '../../models/kindergarten.model';

@Component({
  selector: 'app-calendar-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-white tracking-tight">📅 Child Schedule & Teacher Calendar</h2>
          <p class="text-sm text-slate-400 mt-1">Hour-by-hour detailed daily activities created by teachers for parent monitoring.</p>
        </div>
        @if (dataService.currentUser().role === 'teacher') {
          <span class="bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs px-4 py-2 rounded-xl font-bold flex items-center gap-2">👩‍🏫 Teacher Mode: You can add schedule items below</span>
        } @else {
          <span class="bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs px-4 py-2 rounded-xl font-bold flex items-center gap-2">👀 Parent View: Monitoring child: {{ dataService.currentUser().childName || 'Leo Parent' }}</span>
        }
      </div>

      @if (dataService.currentUser().role === 'teacher') {
        <!-- Teacher Add Schedule Form -->
        <div class="bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 space-y-5">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>➕</span> Add New Schedule Activity</h3>
          @if (schedSuccessMsg) {
            <div class="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-2xl text-sm font-medium animate-pulse">{{ schedSuccessMsg }}</div>
          }
          <form (submit)="onAddSchedule($event)" class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Day</label>
              <select [(ngModel)]="schedDay" name="schedDay" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Time Slot (Each Hour)</label>
              <input [(ngModel)]="schedTimeSlot" name="schedTimeSlot" type="text" placeholder="e.g. 10:00 - 11:00" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Activity Name</label>
              <input [(ngModel)]="schedActivityName" name="schedActivityName" type="text" placeholder="e.g. Science Experiment" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Activity Details / Description</label>
              <input [(ngModel)]="schedDescription" name="schedDescription" type="text" placeholder="Detailed description of what the child will do..." class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="flex items-end">
              <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/25 transition-all duration-300 hover:scale-[1.02] active:scale-95">Publish Activity Slot</button>
            </div>
          </form>
        </div>
      }

      <!-- Schedule Table / Timeline -->
      <div class="bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-800 overflow-hidden">
        <div class="p-5 bg-slate-950/60 border-b border-slate-800 font-bold text-slate-200 text-sm uppercase tracking-wider">Weekly Hourly Schedule</div>
        <div class="divide-y divide-slate-800/80">
          @for (s of dataService.schedules(); track s.id) {
            <div class="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-800/40 transition">
              <div class="flex items-start gap-4">
                <div class="bg-indigo-950 border border-indigo-800/60 text-indigo-300 font-bold text-xs px-3.5 py-2.5 rounded-2xl text-center min-w-[100px] shadow-sm">
                  <span class="text-sm font-extrabold text-white">{{ s.day }}</span><br>
                  <span class="text-[11px] text-indigo-400 font-medium">{{ s.timeSlot }}</span>
                </div>
                <div>
                  <h4 class="font-bold text-white text-base tracking-tight">{{ s.activityName }}</h4>
                  <p class="text-xs text-slate-300 mt-1 leading-relaxed">{{ s.description }}</p>
                  <span class="inline-flex items-center gap-1 mt-2.5 text-[11px] bg-slate-950 border border-slate-800 text-slate-300 px-3 py-1 rounded-xl font-medium">Instructor: 👩‍🏫 {{ s.teacherName }}</span>
                </div>
              </div>
              <div class="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                <span class="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs px-3.5 py-1.5 rounded-full font-bold">Status: Active</span>
                @if (dataService.currentUser().role === 'admin' || dataService.currentUser().role === 'teacher') {
                  <button (click)="dataService.deleteSchedule(s.id)" class="text-red-400 hover:text-red-300 text-xs font-semibold px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition">Delete</button>
                }
              </div>
            </div>
          } @empty {
            <div class="p-12 text-center text-slate-400">No scheduled activities found.</div>
          }
        </div>
      </div>
    </div>
  `
})
export class CalendarTabComponent {
  dataService = inject(DataService);

  schedKindergartenId = 'k1';
  schedDay = 'Monday';
  schedTimeSlot = '11:30 - 12:30';
  schedActivityName = 'Story & Puppet Time';
  schedDescription = 'Interactive storytelling with hand puppets.';
  schedSuccessMsg = '';

  onAddSchedule(event: Event) {
    event.preventDefault();
    if (!this.schedActivityName) return;
    const item: ScheduleItem = {
      id: 's_' + Date.now(),
      kindergartenId: this.schedKindergartenId,
      day: this.schedDay,
      timeSlot: this.schedTimeSlot,
      activityName: this.schedActivityName,
      description: this.schedDescription,
      teacherName: this.dataService.currentUser().name
    };
    this.dataService.addSchedule(item);
    this.schedSuccessMsg = 'Schedule item added successfully!';
    setTimeout(() => this.schedSuccessMsg = '', 2000);
  }
}
