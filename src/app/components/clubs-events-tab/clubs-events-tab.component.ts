import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { DataService } from '../../services/data.service';
import { Club, KindergartenEvent, ChildRegistration, EventParticipant } from '../../models/kindergarten.model';

@Component({
  selector: 'app-clubs-events-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-8 animate-fade-in max-w-6xl mx-auto pb-12">
      <!-- Header Banner -->
      <div class="bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-950 p-6 sm:p-8 rounded-3xl shadow-2xl border border-indigo-500/20 flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <span class="bg-indigo-500/20 text-indigo-300 text-xs font-black px-3 py-1.5 rounded-full border border-indigo-500/30">🧸 Interactive Kindergarten Hub</span>
          <h2 class="text-2xl sm:text-3xl font-black text-white mt-2 tracking-tight">Child Registration, Clubs & Monthly Events</h2>
          <p class="text-sm text-slate-300 mt-1">Manage child enrollments, kindergarten clubs by owners, and once-a-month events with child participants.</p>
        </div>
        @if (dataService.currentUser()?.role === 'owner' || dataService.currentUser()?.role === 'admin') {
          <div class="flex gap-2">
            <button (click)="activeSubTab.set('club')" [class.bg-indigo-600]="activeSubTab() === 'club'" [class.bg-slate-800]="activeSubTab() !== 'club'" class="px-4 py-2.5 rounded-xl font-bold text-xs text-white transition shadow-md">➕ Add Club</button>
            <button (click)="activeSubTab.set('event')" [class.bg-indigo-600]="activeSubTab() === 'event'" [class.bg-slate-800]="activeSubTab() !== 'event'" class="px-4 py-2.5 rounded-xl font-bold text-xs text-white transition shadow-md">📅 Monthly Event</button>
            <button (click)="activeSubTab.set('stripe')" [class.bg-indigo-600]="activeSubTab() === 'stripe'" [class.bg-slate-800]="activeSubTab() !== 'stripe'" class="px-4 py-2.5 rounded-xl font-bold text-xs text-white transition shadow-md">💳 Stripe API</button>
          </div>
        }
      </div>

      <!-- Stripe API Key Config Modal / Banner if owner/admin -->
      @if (activeSubTab() === 'stripe') {
        <div class="bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-800 space-y-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>💳</span> Dynamic Stripe API Configuration</h3>
          <p class="text-xs text-slate-400">Configure your live or test Stripe Publishable and Secret keys for dynamic online payments. No hardcoded credentials.</p>
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Stripe Publishable Key (pk_test_... / pk_live_...)</label>
              <input [(ngModel)]="stripePubKeyInput" type="text" placeholder="pk_test_..." class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Stripe Secret Key (sk_test_... / sk_live_...)</label>
              <input [(ngModel)]="stripeSecKeyInput" type="password" placeholder="sk_test_..." class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <button (click)="saveStripeKeys()" class="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg">Save Stripe Credentials Securely</button>
          </div>
        </div>
      }

      <!-- Owner: Add Club Form -->
      @if (activeSubTab() === 'club' && (dataService.currentUser()?.role === 'owner' || dataService.currentUser()?.role === 'admin')) {
        <div class="bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-800 space-y-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>🎸</span> Create Kindergarten Club</h3>
          <form (submit)="onCreateClub($event)" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Select Kindergarten</label>
              <select [(ngModel)]="clubKindergartenId" name="clubKindergartenId" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none">
                @for (k of dataService.kindergartens(); track k.id) {
                  <option [value]="k.id">{{ k.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Club Name</label>
              <input [(ngModel)]="clubName" name="clubName" type="text" placeholder="e.g. Little Chess Masters" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Category</label>
              <input [(ngModel)]="clubCategory" name="clubCategory" type="text" placeholder="e.g. Mind & Strategy" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Schedule</label>
              <input [(ngModel)]="clubSchedule" name="clubSchedule" type="text" placeholder="e.g. Every Thursday 15:00" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Instructor</label>
              <input [(ngModel)]="clubInstructor" name="clubInstructor" type="text" placeholder="Teacher name" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none" required>
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Description</label>
              <textarea [(ngModel)]="clubDesc" name="clubDesc" rows="2" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none resize-none"></textarea>
            </div>
            <div class="md:col-span-2">
              <button type="submit" class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg">Publish Club</button>
            </div>
          </form>
        </div>
      }

      <!-- Owner: Add Monthly Event Form -->
      @if (activeSubTab() === 'event' && (dataService.currentUser()?.role === 'owner' || dataService.currentUser()?.role === 'admin')) {
        <div class="bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-800 space-y-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>🗓️</span> Organize Once-a-Month Kindergarten Event</h3>
          <form (submit)="onCreateEvent($event)" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Select Kindergarten</label>
              <select [(ngModel)]="eventKindergartenId" name="eventKindergartenId" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none">
                @for (k of dataService.kindergartens(); track k.id) {
                  <option [value]="k.id">{{ k.name }}</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Event Title</label>
              <input [(ngModel)]="eventTitle" name="eventTitle" type="text" placeholder="e.g. December Winter Carnival" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Event Month / Period</label>
              <input [(ngModel)]="eventMonth" name="eventMonth" type="text" placeholder="e.g. December 2026" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Event Date</label>
              <input [(ngModel)]="eventDate" name="eventDate" type="date" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none" required>
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Description</label>
              <textarea [(ngModel)]="eventDesc" name="eventDesc" rows="2" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm outline-none resize-none"></textarea>
            </div>
            <div class="md:col-span-2">
              <button type="submit" class="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg">Schedule Monthly Event</button>
            </div>
          </form>
        </div>
      }

      <!-- Main Grid: Child Registration, Clubs, and Events -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- 1. Register Child Section -->
        <div class="bg-slate-900/90 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 space-y-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>👶</span> Register Child in Kindergarten</h3>
          <p class="text-xs text-slate-400">Parents can enroll their child in any kindergarten with chosen subscription tier.</p>

          <form (submit)="onRegisterChild($event)" class="space-y-3.5">
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Child Name</label>
              <input [(ngModel)]="regChildName" name="regChildName" type="text" placeholder="Child full name" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-sm outline-none" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Target Kindergarten</label>
              <select [(ngModel)]="regKindergartenId" name="regKindergartenId" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-sm outline-none">
                @for (k of dataService.kindergartens(); track k.id) {
                  <option [value]="k.id">{{ k.name }} ({{ k.subscriptionPlan }})</option>
                }
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Subscription Category by Price</label>
              <select [(ngModel)]="regPlan" name="regPlan" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3 py-2 text-sm outline-none">
                <option value="Basic">Basic Plan ($200/mo)</option>
                <option value="Standard">Standard Plan ($350/mo)</option>
                <option value="Premium">Premium Plan ($500/mo)</option>
              </select>
            </div>
            <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3 rounded-xl shadow-lg text-sm flex items-center justify-center gap-2"><span>💳</span> Register</button>
          </form>

          <div class="pt-4 border-t border-slate-800 space-y-2">
            <h4 class="font-bold text-xs text-slate-300 uppercase tracking-wider">Enrolled Children</h4>
            <div class="space-y-2 max-h-48 overflow-y-auto">
              @for (cr of dataService.childRegistrations(); track cr.id) {
                <div class="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs flex justify-between items-center">
                  <div>
                    <span class="font-bold text-white block">{{ cr.childName }}</span>
                    <span class="text-indigo-400">{{ getKindergartenName(cr.kindergartenId) }}</span>
                  </div>
                  <span class="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">{{ cr.plan }}</span>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- 2. Clubs Inside Kindergarten -->
        <div class="bg-slate-900/90 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 space-y-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>🎸</span> Kindergarten Clubs</h3>
          <p class="text-xs text-slate-400">Specialized clubs organized inside kindergartens by owners.</p>

          <div class="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            @for (club of dataService.clubs(); track club.id) {
              <div class="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                <div class="flex justify-between items-start">
                  <div>
                    <h4 class="font-bold text-white text-sm">{{ club.name }}</h4>
                    <span class="text-[10px] bg-indigo-950 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-800 font-bold">{{ club.category }}</span>
                  </div>
                  <span class="text-xs text-slate-400">🏢 {{ getKindergartenName(club.kindergartenId) }}</span>
                </div>
                <p class="text-xs text-slate-300">{{ club.description }}</p>
                <div class="text-[11px] text-slate-400 flex justify-between pt-2 border-t border-slate-900">
                  <span>🕒 {{ club.schedule }}</span>
                  <span class="font-bold text-indigo-300">Coach: {{ club.instructor }}</span>
                </div>
              </div>
            } @empty {
              <p class="text-xs text-slate-500 text-center py-6">No clubs created yet.</p>
            }
          </div>
        </div>

        <!-- 3. Monthly Events & Child Participants -->
        <div class="bg-slate-900/90 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 space-y-4">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>🏆</span> Monthly Events & Participants</h3>
          <p class="text-xs text-slate-400">Once-a-month events where children participate.</p>

          <div class="space-y-4 max-h-[380px] overflow-y-auto pr-1">
            @for (ev of dataService.events(); track ev.id) {
              <div class="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div class="flex justify-between items-start">
                  <div>
                    <span class="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded-full border border-purple-800 font-bold">{{ ev.month }}</span>
                    <h4 class="font-bold text-white text-sm mt-1">{{ ev.title }}</h4>
                  </div>
                  <span class="text-xs text-emerald-400 font-bold">📅 {{ ev.eventDate }}</span>
                </div>
                <p class="text-xs text-slate-300">{{ ev.description }}</p>

                <!-- Participants list for this event -->
                <div class="pt-2 border-t border-slate-900 space-y-1.5">
                  <div class="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">Registered Children Participants:</div>
                  <div class="flex flex-wrap gap-1.5">
                    @for (part of getParticipants(ev.id); track part.id) {
                      <span class="bg-indigo-950/80 border border-indigo-800 text-indigo-200 text-xs px-2.5 py-1 rounded-lg font-medium">👶 {{ part.childName }}</span>
                    } @empty {
                      <span class="text-xs text-slate-500 italic">No participants yet.</span>
                    }
                  </div>

                  <div class="pt-2 flex gap-2">
                    <input [(ngModel)]="participatingChildName[ev.id]" type="text" placeholder="Child name" class="w-full bg-slate-900 text-slate-200 border border-slate-700 rounded-lg px-2.5 py-1 text-xs outline-none">
                    <button (click)="registerChildForEvent(ev.id)" class="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3 py-1 rounded-lg whitespace-nowrap">Add Child</button>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClubsEventsTabComponent {
  dataService = inject(DataService);
  router = inject(Router);
  http = inject(HttpClient);
  apiUrl = environment.apiEndpoint;

  activeSubTab = signal<'main' | 'club' | 'event' | 'stripe'>('main');

  // Stripe
  stripePubKeyInput = this.dataService.stripePublishableKey();
  stripeSecKeyInput = '';

  // Club form
  clubKindergartenId = 'k1';
  clubName = '';
  clubCategory = '';
  clubSchedule = '';
  clubInstructor = '';
  clubDesc = '';

  // Event form
  eventKindergartenId = 'k1';
  eventTitle = '';
  eventMonth = 'December 2026';
  eventDate = '2026-12-20';
  eventDesc = '';

  // Child registration form
  regChildName = this.dataService.currentUser()?.childName || '';
  regKindergartenId = 'k1';
  regPlan: 'Basic' | 'Standard' | 'Premium' = 'Standard';

  // Participating child dictionary
  participatingChildName: { [eventId: string]: string } = {};

  saveStripeKeys() {
    this.dataService.setStripePublishableKey(this.stripePubKeyInput);
    this.dataService.setStripeSecretKey(this.stripeSecKeyInput);
  }

  onCreateClub(event: Event) {
    event.preventDefault();
    if (!this.clubName) return;
    const club: Club = {
      id: 'cl_' + Date.now(),
      kindergartenId: this.clubKindergartenId,
      name: this.clubName,
      description: this.clubDesc,
      schedule: this.clubSchedule,
      category: this.clubCategory,
      instructor: this.clubInstructor
    };
    this.dataService.addClub(club);
    this.clubName = '';
    this.clubCategory = '';
    this.clubSchedule = '';
    this.clubInstructor = '';
    this.clubDesc = '';
    this.activeSubTab.set('main');
  }

  onCreateEvent(event: Event) {
    event.preventDefault();
    if (!this.eventTitle) return;
    const ev: KindergartenEvent = {
      id: 'ev_' + Date.now(),
      kindergartenId: this.eventKindergartenId,
      title: this.eventTitle,
      description: this.eventDesc,
      eventDate: this.eventDate,
      month: this.eventMonth
    };
    this.dataService.addEvent(ev);
    this.eventTitle = '';
    this.eventDesc = '';
    this.activeSubTab.set('main');
  }

  onRegisterChild(event: Event) {
    this.onRegisterAndCheckout(event);
  }

  onRegisterAndCheckout(event: Event) {
    event.preventDefault();
    // if (!this.regChildName) return;

    // // 1. Register child locally & in service
    // const reg: ChildRegistration = {
    //   id: 'cr_' + Date.now(),
    //   childName: this.regChildName,
    //   parentId: this.dataService.currentUser()?.id,
    //   kindergartenId: this.regKindergartenId,
    //   plan: this.regPlan,
    //   status: 'Enrolled',
    //   registrationDate: new Date().toISOString().split('T')[0]
    // };
    // this.dataService.registerChild(reg);

    // // 2. Determine price based on selected plan
    // let amount = 350;
    // if (this.regPlan === 'Basic') amount = 200;
    // if (this.regPlan === 'Standard') amount = 350;
    // if (this.regPlan === 'Premium') amount = 500;

    // const kName = this.getKindergartenName(this.regKindergartenId);

    // // 3. Call backend Stripe checkout session API
    // const payload = {
    //   amount: amount,
    //   kindergartenName: `${kName} (${this.regPlan} Plan - Child: ${this.regChildName})`,
    //   childName: this.regChildName,
    //   parentId: this.dataService.currentUser()?.id,
    //   stripeSecretKey: this.dataService.stripeSecretKey()
    // };

    this.dataService.showToast('Connecting to Stripe Checkout API...', 'info');

    this.http.post<any>(`${this.apiUrl}/payments/create-checkout-session`, event).subscribe({
      next: (res) => {
        if (res && res.url) {
          window.location.href = res.url;
        } else {
          this.router.navigate(['/payments']);
        }
      },
      error: (err) => {
        console.warn('Backend Stripe checkout session error, redirecting to Payments Tab.', err);
        this.router.navigate(['/payments']);
      }
    });
  }

  getKindergartenName(kId: string): string {
    const k = this.dataService.kindergartens().find(item => item.id === kId);
    return k ? k.name : 'Kindergarten';
  }

  getParticipants(eventId: string): EventParticipant[] {
    return this.dataService.eventParticipants().filter(p => p.eventId === eventId);
  }

  registerChildForEvent(eventId: string) {
    // const childName = this.participatingChildName[eventId];
    // if (!childName) return;
    // const part: EventParticipant = {
    //   id: 'ep_' + Date.now(),
    //   eventId: eventId,
    //   childName: childName,
    //   parentId: this.dataService.currentUser().id,
    //   registrationDate: new Date().toISOString().split('T')[0]
    // };
    // this.dataService.registerForEvent(part);
    // this.participatingChildName[eventId] = '';
  }
}
