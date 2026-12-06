import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { Kindergarten } from '../../models/kindergarten.model';

@Component({
  selector: 'app-post-kindergarten-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-2xl mx-auto bg-slate-900/85 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl border border-slate-800 space-y-6 animate-fade-in">
      <div>
        <h2 class="text-2xl font-black text-white tracking-tight flex items-center gap-2"><span>➕</span> Post New Kindergarten</h2>
        <p class="text-sm text-slate-400 mt-1">Publish your kindergarten with photo, activities, and schedule details.</p>
      </div>

      @if (postSuccessMsg) {
        <div class="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-2xl text-sm font-medium animate-pulse">{{ postSuccessMsg }}</div>
      }

      <form (submit)="onPostKindergarten($event)" class="space-y-4">
        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Kindergarten Name</label>
          <input [(ngModel)]="newKindergartenName" name="newKindergartenName" type="text" placeholder="e.g. Little Angels Academy" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Region</label>
            <select [(ngModel)]="newRegion" name="newRegion" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="North District">North District</option>
              <option value="East Suburbs">East Suburbs</option>
              <option value="Downtown">Downtown</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Subscription Tier</label>
            <select [(ngModel)]="newSubPlan" name="newSubPlan" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="Basic">Basic</option>
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Address</label>
          <input [(ngModel)]="newAddress" name="newAddress" type="text" placeholder="Full street address" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Photo URL</label>
          <input [(ngModel)]="newPhotoUrl" name="newPhotoUrl" type="text" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" required>
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Activities (comma separated)</label>
          <input [(ngModel)]="newActivitiesStr" name="newActivitiesStr" type="text" placeholder="Swimming, Music, Painting" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
        </div>

        <div>
          <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Description</label>
          <textarea [(ngModel)]="newDescription" name="newDescription" rows="3" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none" placeholder="Write about your kindergarten facilities and philosophy..."></textarea>
        </div>

        <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-2xl shadow-xl shadow-indigo-600/30 transition-all duration-300 hover:scale-[1.02] active:scale-95">Publish Kindergarten Listing</button>
      </form>
    </div>
  `
})
export class PostKindergartenTabComponent {
  dataService = inject(DataService);
  router = inject(Router);

  newKindergartenName = '';
  newRegion = 'North District';
  newAddress = '';
  newSubPlan: 'Basic' | 'Standard' | 'Premium' = 'Standard';
  newPhotoUrl = 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop&q=80';
  newDescription = '';
  newActivitiesStr = 'Drawing, Music, Playground';
  postSuccessMsg = '';

  onPostKindergarten(event: Event) {
    // event.preventDefault();
    // if (!this.newKindergartenName || !this.newAddress) return;
    // const k: Kindergarten = {
    //   id: 'k_' + Date.now(),
    //   name: this.newKindergartenName,
    //   region: this.newRegion,
    //   address: this.newAddress,
    //   subscriptionPlan: this.newSubPlan,
    //   photoUrl: this.newPhotoUrl || 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop&q=80',
    //   description: this.newDescription,
    //   activities: this.newActivitiesStr.split(',').map((s: string) => s.trim()).filter(Boolean),
    //   ownerId: this.dataService.currentUser().id
    // };
    // this.dataService.addKindergarten(k);
    // this.postSuccessMsg = 'Kindergarten posted successfully!';
    // setTimeout(() => {
    //   this.postSuccessMsg = '';
    //   this.router.navigate(['/home']);
    // }, 1500);
  }
}
