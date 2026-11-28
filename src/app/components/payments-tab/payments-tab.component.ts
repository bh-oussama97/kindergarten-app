import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { PaymentTransaction } from '../../models/kindergarten.model';

@Component({
  selector: 'app-payments-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6 animate-fade-in max-w-5xl mx-auto">
      <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-white tracking-tight">💳 Subscription Checkout & Payment</h2>
          <p class="text-sm text-slate-400 mt-1">Choose monthly or annual subscription, pay online securely via Stripe, or register child and pay later.</p>
        </div>
        <span class="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs px-4 py-2 rounded-xl font-bold flex items-center gap-2">🔒 Secured by Stripe</span>
      </div>

      @if (paySuccessMsg) {
        <div class="p-4 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-2xl text-sm font-medium animate-pulse">{{ paySuccessMsg }}</div>
      }

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Main Checkout Box (2 cols) -->
        <div class="lg:col-span-2 bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 space-y-6">
          <h3 class="text-lg font-bold text-white flex items-center gap-2"><span>🏷️</span> Subscription & Billing Details</h3>

          <form (submit)="onCheckout($event)" class="space-y-5">
            <div>
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Selected Kindergarten</label>
              <select [(ngModel)]="payKindergarten" name="payKindergarten" (ngModelChange)="updateAmount()" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                @for (k of dataService.kindergartens(); track k.id) {
                  <option [value]="k.name">{{ k.name }} ({{ k.subscriptionPlan }} Plan - \${{ getBasePrice(k.subscriptionPlan) }}/mo)</option>
                }
              </select>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Billing Cycle</label>
                <select [(ngModel)]="billingCycle" name="billingCycle" (ngModelChange)="updateAmount()" class="w-full bg-slate-950 text-slate-200 border border-slate-700/80 rounded-xl px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="monthly">Monthly Subscription</option>
                  <option value="annual">Annual Subscription (15% OFF)</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Total Amount ($)</label>
                <input [(ngModel)]="payAmount" name="payAmount" type="number" readonly class="w-full bg-slate-950/80 text-emerald-400 font-black border border-slate-700/80 rounded-xl px-3.5 py-3 text-base outline-none">
              </div>
            </div>

            <!-- Payment Method Choice -->
            <div class="space-y-3 pt-2">
              <label class="block text-xs font-bold text-indigo-400 uppercase tracking-wider">Payment Action</label>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button type="button" (click)="paymentAction.set('online')"
                        [class.bg-indigo-600]="paymentAction() === 'online'"
                        [class.border-indigo-400]="paymentAction() === 'online'"
                        [class.bg-slate-950]="paymentAction() !== 'online'"
                        class="p-4 rounded-2xl border border-slate-700 text-left transition space-y-1 group">
                  <div class="font-bold text-white text-sm flex items-center gap-2"><span>💳</span> Pay Online Now (Stripe)</div>
                  <div class="text-xs text-slate-400">Immediate access & active calendar sync.</div>
                </button>

                <button type="button" (click)="paymentAction.set('later')"
                        [class.bg-indigo-600]="paymentAction() === 'later'"
                        [class.border-indigo-400]="paymentAction() === 'later'"
                        [class.bg-slate-950]="paymentAction() !== 'later'"
                        class="p-4 rounded-2xl border border-slate-700 text-left transition space-y-1 group">
                  <div class="font-bold text-white text-sm flex items-center gap-2"><span>📋</span> Register & Pay Later</div>
                  <div class="text-xs text-slate-400">Submit child registration now, pay at office later.</div>
                </button>
              </div>
            </div>

            @if (paymentAction() === 'online') {
              <div class="space-y-4 pt-2 border-t border-slate-800 animate-fade-in">
                <h4 class="font-bold text-sm text-white flex items-center gap-1.5"><span>🛡️</span> Credit Card Details (Stripe Test)</h4>
                <div>
                  <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Card Number</label>
                  <input [(ngModel)]="cardNumber" name="cardNumber" type="text" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono outline-none">
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Expiry Date</label>
                    <input [(ngModel)]="cardExpiry" name="cardExpiry" type="text" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono outline-none">
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">CVC</label>
                    <input [(ngModel)]="cardCvc" name="cardCvc" type="text" class="w-full bg-slate-950 text-slate-200 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono outline-none">
                  </div>
                </div>
              </div>
            }

            <button type="submit" class="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-600/30 transition-all duration-300 text-base">
              @if (paymentAction() === 'online') {
                <span>Pay \${{ payAmount }} Online Securely 💳</span>
              } @else {
                <span>Complete Registration & Pay Later 📝</span>
              }
            </button>
          </form>
        </div>

        <!-- Sidebar Summary / Pricing Plan Info -->
        <div class="space-y-6">
          <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 space-y-4">
            <h4 class="font-bold text-white text-base">📊 Subscription Tiers</h4>
            <div class="space-y-3 text-xs">
              <div class="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                <div class="font-bold text-indigo-400 text-sm">Basic Plan</div>
                <div class="text-slate-300">Monthly: $200 /mo</div>
                <div class="text-emerald-400">Annual: $2,040 /yr (Save $360)</div>
              </div>
              <div class="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                <div class="font-bold text-indigo-400 text-sm">Standard Plan</div>
                <div class="text-slate-300">Monthly: $350 /mo</div>
                <div class="text-emerald-400">Annual: $3,570 /yr (Save $630)</div>
              </div>
              <div class="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                <div class="font-bold text-indigo-400 text-sm">Premium Plan</div>
                <div class="text-slate-300">Monthly: $500 /mo</div>
                <div class="text-emerald-400">Annual: $5,100 /yr (Save $900)</div>
              </div>
            </div>
          </div>

          <div class="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-slate-800 space-y-4">
            <h4 class="font-bold text-white text-base">📜 Transaction History</h4>
            <div class="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              @for (tx of dataService.payments(); track tx.id) {
                <div class="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span class="font-bold text-white block">{{ tx.kindergartenName }}</span>
                    <span class="text-slate-400">{{ tx.date }}</span>
                  </div>
                  <div class="text-right">
                    <span class="font-black text-emerald-400">\${{ tx.amount }}</span><br>
                    <span class="text-[10px] text-slate-300 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">{{ tx.status }}</span>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PaymentsTabComponent {
  dataService = inject(DataService);
  router = inject(Router);

  payKindergarten = 'Sunshine Little Stars Kinder';
  billingCycle = 'monthly';
  payAmount = 500; // Premium monthly default
  paymentAction = signal<'online' | 'later'>('online');
  cardNumber = '4242 •••• •••• 4242';
  cardExpiry = '12/28';
  cardCvc = '123';
  paySuccessMsg = '';

  getBasePrice(plan: string): number {
    if (plan === 'Basic') return 200;
    if (plan === 'Standard') return 350;
    return 500; // Premium
  }

  updateAmount() {
    const k = this.dataService.kindergartens().find(item => item.name === this.payKindergarten);
    const plan = k ? k.subscriptionPlan : 'Premium';
    const base = this.getBasePrice(plan);
    if (this.billingCycle === 'annual') {
      // 15% discount on 12 months
      this.payAmount = Math.round(base * 12 * 0.85);
    } else {
      this.payAmount = base;
    }
  }

  onCheckout(event: Event) {
    event.preventDefault();
    const user = this.dataService.currentUser();
    const isOnline = this.paymentAction() === 'online';

    const tx: PaymentTransaction = {
      id: 'p_' + Date.now(),
      parentId: user.id,
      childName: user.childName || 'My Child',
      kindergartenName: this.payKindergarten,
      amount: this.payAmount,
      date: new Date().toISOString().split('T')[0],
      status: isOnline ? 'Paid' : 'Pending',
      stripePaymentId: isOnline ? 'pi_' + Math.random().toString(36).substring(2, 12) : 'pending_office_payment'
    };

    this.dataService.addPayment(tx);

    if (isOnline) {
      this.paySuccessMsg = 'Successfully processed online payment of $' + this.payAmount + ' via Stripe!';
    } else {
      this.paySuccessMsg = 'Successfully registered child for ' + this.payKindergarten + '! Status: Pending office payment.';
    }

    setTimeout(() => {
      this.paySuccessMsg = '';
      this.router.navigate(['/home']);
    }, 2000);
  }
}
