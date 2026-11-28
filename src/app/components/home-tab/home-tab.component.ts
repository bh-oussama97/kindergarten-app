import { Component, output, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { Kindergarten } from '../../models/kindergarten.model';

@Component({
  selector: 'app-home-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- Hero Banner -->
      <div class="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 text-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-indigo-500/20 flex flex-col md:flex-row justify-between items-center gap-8">
        <div class="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div class="space-y-4 max-w-xl relative z-10">
          <span class="inline-flex items-center gap-1.5 bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs uppercase font-extrabold px-3.5 py-1.5 rounded-full shadow-inner">
            <span>✨</span> Welcome Parents & Owners
          </span>
          <h2 class="text-3xl sm:text-4xl font-black tracking-tight leading-tight">Find the Perfect Kindergarten for Your Child</h2>
          <p class="text-slate-300 text-sm sm:text-base leading-relaxed">
            Explore trusted kindergartens by region and subscription tier. Monitor schedules in real-time, view rich activities, and pay secure online subscriptions via Stripe.
          </p>
        </div>
        <div class="flex flex-col sm:flex-row gap-3.5 w-full md:w-auto relative z-10">
          <button (click)="router.navigate(['/map'])" class="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-6 py-3.5 rounded-2xl font-bold shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2">View on Map 🗺️</button>
          <button (click)="router.navigate(['/register'])" class="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-6 py-3.5 rounded-2xl font-bold shadow-xl shadow-emerald-600/30 transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2">Get Started 🚀</button>
        </div>
      </div>

      <!-- Filters Section -->
      <div class="bg-slate-900/80 backdrop-blur-xl p-5 rounded-2xl shadow-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-4 w-full sm:w-auto">
          <div class="w-full sm:w-48">
            <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Region</label>
            <select [(ngModel)]="selectedRegion" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
              @for (r of regions; track r) {
                <option [value]="r">{{ r }}</option>
              }
            </select>
          </div>
          <div class="w-full sm:w-48">
            <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Subscription Tier</label>
            <select [(ngModel)]="selectedSubscription" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
              @for (s of subscriptions; track s) {
                <option [value]="s">{{ s }}</option>
              }
            </select>
          </div>
        </div>
        <div class="text-sm font-medium text-slate-400 bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800">
          Showing <span class="font-black text-indigo-400">{{ filteredKindergartens().length }}</span> kindergartens
        </div>
      </div>

      <!-- Kindergarten Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (k of filteredKindergartens(); track k.id) {
          <div class="bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-xl border border-slate-800 overflow-hidden hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1 flex flex-col group">
            <div class="relative h-52 bg-slate-950 overflow-hidden">
              <img [src]="k.photoUrl" [alt]="k.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90">
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
              <span class="absolute top-3.5 right-3.5 bg-indigo-600 text-white text-xs font-extrabold px-3 py-1.5 rounded-full shadow-lg border border-indigo-400/30">
                {{ k.subscriptionPlan }} Plan
              </span>
              <span class="absolute bottom-3.5 left-3.5 bg-slate-950/80 backdrop-blur-md text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1 shadow-md">
                📍 {{ k.region }}
              </span>
            </div>
            <div class="p-6 flex-1 flex flex-col justify-between space-y-5">
              <div class="space-y-2.5">
                <h3 class="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">{{ k.name }}</h3>
                <p class="text-xs text-slate-400 flex items-center gap-1.5 font-medium">🏢 {{ k.address }}</p>
                <p class="text-sm text-slate-300 leading-relaxed line-clamp-2">{{ k.description }}</p>
              </div>

              <div class="space-y-2">
                <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Featured Activities:</span>
                <div class="flex flex-wrap gap-1.5">
                  @for (act of k.activities; track act) {
                    <span class="bg-indigo-950/80 border border-indigo-800/50 text-indigo-300 text-xs px-3 py-1 rounded-lg font-medium shadow-sm">{{ act }}</span>
                  }
                </div>
              </div>

              <div class="pt-4 border-t border-slate-800/80 flex justify-between items-center gap-3">
                <button (click)="router.navigate(['/calendar'])" class="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition flex items-center gap-1">View Schedule 📅</button>
                <button (click)="router.navigate(['/payments'])" class="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs px-4 py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-600/20 transition-all duration-300 hover:scale-105 active:scale-95">Pay Subscription 💳</button>
              </div>
            </div>
          </div>
        } @empty {
          <div class="col-span-full py-16 text-center bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-slate-800">
            <span class="text-5xl">🔍</span>
            <p class="text-slate-300 font-bold text-lg mt-3">No kindergartens found matching your filters.</p>
            <p class="text-xs text-slate-500 mt-1">Try changing the region or subscription filter.</p>
          </div>
        }
      </div>
    </div>
  `
})
export class HomeTabComponent {
  dataService = inject(DataService);
  router = inject(Router);

  selectedRegion = signal<string>('All');
  selectedSubscription = signal<string>('All');

  regions = ['All', 'North District', 'East Suburbs', 'Downtown'];
  subscriptions = ['All', 'Basic', 'Standard', 'Premium'];

  filteredKindergartens = computed(() => {
    const reg = this.selectedRegion();
    const sub = this.selectedSubscription();
    return this.dataService.kindergartens().filter((k: Kindergarten) => {
      const matchRegion = reg === 'All' || k.region === reg;
      const matchSub = sub === 'All' || k.subscriptionPlan === sub;
      return matchRegion && matchSub;
    });
  });
}
