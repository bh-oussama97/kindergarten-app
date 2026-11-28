import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { PaymentTransaction } from '../../models/kindergarten.model';

@Component({
  selector: 'app-payments-tab',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payments-tab.component.html'
})
export class PaymentsTabComponent {
  dataService = inject(DataService);
  router = inject(Router);

  payKindergarten = 'Sunshine Little Stars Kinder';
  payAmount = 350;
  cardNumber = '4242 •••• •••• 4242';
  cardExpiry = '12/28';
  cardCvc = '123';
  paySuccessMsg = '';

  onProcessStripePayment(event: Event) {
    event.preventDefault();
    const user = this.dataService.currentUser();
    const tx: PaymentTransaction = {
      id: 'p_' + Date.now(),
      parentId: user.id,
      childName: user.childName || 'My Child',
      kindergartenName: this.payKindergarten,
      amount: this.payAmount,
      date: new Date().toISOString().split('T')[0],
      status: 'Paid',
      stripePaymentId: 'pi_' + Math.random().toString(36).substring(2, 12)
    };
    this.dataService.addPayment(tx);
    this.paySuccessMsg = 'Payment of $' + this.payAmount + ' processed successfully via Stripe!';
    setTimeout(() => {
      this.paySuccessMsg = '';
      this.router.navigate(['/payments']);
    }, 2000);
  }
}
