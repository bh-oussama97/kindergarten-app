import { Component, inject, signal, computed } from '@angular/core';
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
      <!-- Header banner -->
      <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-white tracking-tight">📅 Interactive Calendar & Schedule</h2>
          <p class="text-sm text-slate-400 mt-1">View monthly calendar grid, click dates to inspect and manage hourly activities.</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button (click)="viewMode.set('calendar')" [class.bg-indigo-600]="viewMode() === 'calendar'" [class.text-white]="viewMode() === 'calendar'" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 transition">📅 Calendar Grid</button>
            <button (click)="viewMode.set('list')" [class.bg-indigo-600]="viewMode() === 'list'" [class.text-white]="viewMode() === 'list'" class="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 transition">📋 List View</button>
          </div>
          @if (dataService.currentUser()?.role === 'teacher') {
            <span class="bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs px-3.5 py-2 rounded-xl font-bold">👩‍🏫 Teacher Mode</span>
          } @else {
            <span class="bg-blue-500/20 border border-blue-500/30 text-blue-300 text-xs px-3.5 py-2 rounded-xl font-bold">👀 Parent: {{ dataService.currentUser()?.childName || 'Leo Parent' }}</span>
          }
        </div>
      </div>

      @if (dataService.currentUser()?.role === 'teacher') {
        <!-- Teacher Add Schedule Form -->
        <div class="bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 space-y-5">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>➕</span> Add New Schedule Activity</h3>
          @if (schedSuccessMsg) {
            <div class="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-2xl text-sm font-medium animate-pulse">{{ schedSuccessMsg }}</div>
          }
          <form (submit)="onAddSchedule($event)" class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Date</label>
              <input [(ngModel)]="schedDate" name="schedDate" type="date" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Day of Week</label>
              <select [(ngModel)]="schedDay" name="schedDay" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="Monday">Monday</option>
                <option value="Tuesday">Tuesday</option>
                <option value="Wednesday">Wednesday</option>
                <option value="Thursday">Thursday</option>
                <option value="Friday">Friday</option>
                <option value="Saturday">Saturday</option>
                <option value="Sunday">Sunday</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Time Slot</label>
              <input [(ngModel)]="schedTimeSlot" name="schedTimeSlot" type="text" placeholder="e.g. 10:00 - 11:00" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Activity Name</label>
              <input [(ngModel)]="schedActivityName" name="schedActivityName" type="text" placeholder="e.g. Science Experiment" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
            </div>
            <div class="md:col-span-3">
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Activity Details / Description</label>
              <input [(ngModel)]="schedDescription" name="schedDescription" type="text" placeholder="Detailed description of what the child will do..." class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div class="flex items-end">
              <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/25 transition-all">Publish Slot</button>
            </div>
          </form>
        </div>
      }

      @if (viewMode() === 'calendar') {
        <!-- Calendar Monthly View -->
        <div class="bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-800 p-6 space-y-6">
          <!-- Calendar Month Navigation -->
          <div class="flex justify-between items-center">
            <h3 class="text-xl font-black text-white flex items-center gap-2">
              <span>🗓️</span> {{ currentMonthName() }} 2026
            </h3>
            <div class="flex items-center gap-2">
              <button (click)="prevMonth()" class="px-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs font-bold text-slate-200 hover:border-indigo-500 transition">← Prev</button>
              <button (click)="todayMonth()" class="px-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs font-bold text-indigo-400 hover:border-indigo-500 transition">Today</button>
              <button (click)="nextMonth()" class="px-4 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs font-bold text-slate-200 hover:border-indigo-500 transition">Next →</button>
            </div>
          </div>

          <!-- Days of Week Header -->
          <div class="grid grid-cols-7 gap-2 text-center">
            @for (d of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; track d) {
              <div class="text-xs font-extrabold text-indigo-400 uppercase tracking-wider py-2 bg-slate-950/60 rounded-xl border border-slate-800/80">{{ d }}</div>
            }
          </div>

          <!-- Calendar Grid Cells -->
          <div class="grid grid-cols-7 gap-2">
            @for (cell of calendarCells(); track $index) {
              <div (click)="selectDate(cell)"
                   [class.bg-indigo-950/40]="cell.isCurrentMonth && cell.dateStr === selectedDateStr()"
                   [class.border-indigo-500]="cell.dateStr === selectedDateStr()"
                   [class.bg-slate-950/30]="!cell.isCurrentMonth"
                   [class.opacity-40]="!cell.isCurrentMonth"
                   class="min-h-[110px] bg-slate-950/70 border border-slate-800/80 rounded-2xl p-2.5 flex flex-col justify-between hover:border-indigo-500/60 transition cursor-pointer group">
                <div class="flex justify-between items-center">
                  <span [class.bg-indigo-600]="cell.isToday" [class.text-white]="cell.isToday" [class.text-slate-300]="!cell.isToday" class="w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold">
                    {{ cell.dayNum }}
                  </span>
                  @if (getActivitiesForDate(cell.dateStr).length > 0) {
                    <span class="bg-indigo-500/20 text-indigo-300 text-[10px] px-2 py-0.5 rounded-full font-bold border border-indigo-500/30">
                      {{ getActivitiesForDate(cell.dateStr).length }} activities
                    </span>
                  }
                </div>
                <div class="space-y-1 overflow-hidden">
                  @for (act of getActivitiesForDate(cell.dateStr).slice(0, 2); track act.id) {
                    <div class="text-[10px] bg-indigo-900/60 border border-indigo-700/50 text-indigo-200 px-2 py-1 rounded-lg truncate font-medium">
                      {{ act.timeSlot }}: {{ act.activityName }}
                    </div>
                  }
                  @if (getActivitiesForDate(cell.dateStr).length > 2) {
                    <div class="text-[9px] text-indigo-400 font-bold pl-1">+{{ getActivitiesForDate(cell.dateStr).length - 2 }} more</div>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Selected Date Activities Detail Panel -->
        <div class="bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-800 p-6 space-y-4">
          <div class="flex justify-between items-center border-b border-slate-800 pb-4">
            <div>
              <h3 class="text-lg font-black text-white flex items-center gap-2">
                <span>📌</span> Schedule for <span class="text-indigo-400">{{ selectedDateStr() }}</span> ({{ getDayOfWeek(selectedDateStr()) }})
              </h3>
              <p class="text-xs text-slate-400 mt-0.5">Showing all scheduled activities and hour slots for this date.</p>
            </div>
            <span class="bg-slate-950 px-4 py-2 rounded-xl text-xs font-bold text-indigo-300 border border-slate-800">
              {{ getActivitiesForSelectedDate().length }} scheduled items
            </span>
          </div>

          <div class="divide-y divide-slate-800/80">
            @for (s of getActivitiesForSelectedDate(); track s.id) {
              <div class="py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div class="flex items-start gap-4">
                  <div class="bg-indigo-950 border border-indigo-800/60 text-indigo-300 font-bold text-xs px-3.5 py-2.5 rounded-2xl text-center min-w-[100px] shadow-sm">
                    <span class="text-sm font-extrabold text-white">{{ s.timeSlot }}</span>
                  </div>
                  <div>
                    <h4 class="font-bold text-white text-base tracking-tight">{{ s.activityName }}</h4>
                    <p class="text-xs text-slate-300 mt-1 leading-relaxed">{{ s.description }}</p>
                    <div class="flex items-center gap-3 mt-2">
                      <span class="text-[11px] bg-slate-950 border border-slate-800 text-slate-300 px-3 py-1 rounded-xl font-medium">👩‍🏫 Instructor: {{ s.teacherName }}</span>
                      <span class="text-[11px] bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full font-bold border border-emerald-500/30">Active</span>
                    </div>
                  </div>
                </div>
                @if (dataService.currentUser()?.role === 'admin' || dataService.currentUser()?.role === 'teacher') {
                  <button (click)="dataService.deleteSchedule(s.id)" class="text-red-400 hover:text-red-300 text-xs font-semibold px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition">Delete</button>
                }
              </div>
            } @empty {
              <div class="py-10 text-center text-slate-400 text-sm">
                No scheduled activities for this date. Select another date or add activities above.
              </div>
            }
          </div>
        </div>
      } @else {
        <!-- Schedule List View -->
        <div class="bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-800 overflow-hidden">
          <div class="p-5 bg-slate-950/60 border-b border-slate-800 font-bold text-slate-200 text-sm uppercase tracking-wider">Weekly Hourly Schedule List</div>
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
                    <div class="flex items-center gap-2 mt-2">
                      @if (s.date) {
                        <span class="text-[11px] bg-slate-950 border border-slate-800 text-indigo-300 px-3 py-1 rounded-xl font-medium">📅 {{ s.date }}</span>
                      }
                      <span class="text-[11px] bg-slate-950 border border-slate-800 text-slate-300 px-3 py-1 rounded-xl font-medium">Instructor: 👩‍🏫 {{ s.teacherName }}</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                  <span class="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs px-3.5 py-1.5 rounded-full font-bold">Status: Active</span>
                  @if (dataService.currentUser()?.role === 'admin' || dataService.currentUser()?.role === 'teacher') {
                    <button (click)="dataService.deleteSchedule(s.id)" class="text-red-400 hover:text-red-300 text-xs font-semibold px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl transition">Delete</button>
                  }
                </div>
              </div>
            } @empty {
              <div class="p-12 text-center text-slate-400">No scheduled activities found.</div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class CalendarTabComponent {
  dataService = inject(DataService);

  viewMode = signal<'calendar' | 'list'>('calendar');

  currentYear = signal<number>(2026);
  currentMonth = signal<number>(10); // 0-indexed: 10 is November 2026
  selectedDateStr = signal<string>('2026-11-01');

  schedKindergartenId = 'k1';
  schedDate = '2026-11-01';
  schedDay = 'Monday';
  schedTimeSlot = '11:30 - 12:30';
  schedActivityName = 'Story & Puppet Time';
  schedDescription = 'Interactive storytelling with hand puppets.';
  schedSuccessMsg = '';

  monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  currentMonthName = computed(() => this.monthNames[this.currentMonth()]);

  calendarCells = computed(() => {
    const year = this.currentYear();
    const month = this.currentMonth();

    // First day of month
    const firstDay = new Date(year, month, 1);
    let startDayOfWeek = firstDay.getDay(); // 0: Sun, 1: Mon, ...
    // Adjust for Monday start (Mon = 0, Sun = 6)
    startDayOfWeek = (startDayOfWeek + 6) % 7;

    // Last day of month
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();

    // Last day of previous month
    const prevLastDay = new Date(year, month, 0).getDate();

    const cells = [];

    // Previous month trailing days
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevLastDay - i;
      const prevMonthNum = month === 0 ? 12 : month;
      const prevYearNum = month === 0 ? year - 1 : year;
      const mStr = String(prevMonthNum).padStart(2, '0');
      const dStr = String(dayNum).padStart(2, '0');
      cells.push({
        dayNum,
        dateStr: `${prevYearNum}-${mStr}-${dStr}`,
        isCurrentMonth: false,
        isToday: false
      });
    }

    // Current month days
    const todayStr = '2026-11-28'; // Current date based on prompt
    for (let d = 1; d <= totalDays; d++) {
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      const dateStr = `${year}-${mStr}-${dStr}`;
      cells.push({
        dayNum: d,
        dateStr,
        isCurrentMonth: true,
        isToday: dateStr === todayStr
      });
    }

    // Next month leading days to complete grid (up to 35 or 42 cells, e.g. 42)
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const nextMonthNum = month === 11 ? 1 : month + 2;
      const nextYearNum = month === 11 ? year + 1 : year;
      const mStr = String(nextMonthNum).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      cells.push({
        dayNum: d,
        dateStr: `${nextYearNum}-${mStr}-${dStr}`,
        isCurrentMonth: false,
        isToday: false
      });
    }

    return cells;
  });

  prevMonth() {
    if (this.currentMonth() === 0) {
      this.currentMonth.set(11);
      this.currentMonth.update(y => y); // year decrement handled below
      this.currentYear.update(y => y - 1);
    } else {
      this.currentMonth.update(m => m - 1);
    }
  }

  nextMonth() {
    if (this.currentMonth() === 11) {
      this.currentMonth.set(0);
      this.currentYear.update(y => y + 1);
    } else {
      this.currentMonth.update(m => m + 1);
    }
  }

  todayMonth() {
    this.currentYear.set(2026);
    this.currentMonth.set(10); // November 2026
    this.selectedDateStr.set('2026-11-28');
  }

  selectDate(cell: { dateStr: string }) {
    this.selectedDateStr.set(cell.dateStr);
    this.schedDate = cell.dateStr;
    // Update day name for form
    this.schedDay = this.getDayOfWeek(cell.dateStr);
  }

  getDayOfWeek(dateStr: string): string {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return 'Monday';
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[d.getDay()];
  }

  getActivitiesForDate(dateStr: string): ScheduleItem[] {
    return this.dataService.schedules().filter(s => s.date === dateStr || (!s.date && s.day === this.getDayOfWeek(dateStr)));
  }

  getActivitiesForSelectedDate(): ScheduleItem[] {
    return this.getActivitiesForDate(this.selectedDateStr());
  }

  onAddSchedule(event: Event) {
    event.preventDefault();
    if (!this.schedActivityName) return;
    const item: ScheduleItem = {
      id: 's_' + Date.now(),
      kindergartenId: this.schedKindergartenId,
      date: this.schedDate,
      day: this.schedDay,
      timeSlot: this.schedTimeSlot,
      activityName: this.schedActivityName,
      description: this.schedDescription,
      teacherName: this.dataService.currentUser()?.name
    };
    this.dataService.addSchedule(item);
    this.schedSuccessMsg = 'Schedule item added successfully!';
    setTimeout(() => this.schedSuccessMsg = '', 2000);
  }
}
