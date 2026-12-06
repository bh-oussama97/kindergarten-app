import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { User, Kindergarten, ScheduleItem, PaymentTransaction, ChildRegistration, Club, KindergartenEvent, EventParticipant } from '../models/kindergarten.model';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiEndpoint;

  // Signals for application state
  users = signal<User[]>([
    { id: 'u1', name: 'Admin User', email: 'admin@kinder.com', role: 'admin', region: 'Downtown' },
    { id: 'u2', name: 'Alice Owner', email: 'owner@kinder.com', role: 'owner', region: 'North District', subscriptionStatus: 'active' },
    { id: 'u3', name: 'Bob Teacher', email: 'teacher@kinder.com', role: 'teacher', region: 'North District' },
    { id: 'u4', name: 'Charlie Parent', email: 'parent@kinder.com', role: 'parent', region: 'North District', childName: 'Leo Parent' },
  ]);

  currentUser = signal<User | null>((() => {
    const userStr = localStorage.getItem('current_user');
    if (userStr) {
      try { return JSON.parse(userStr); } catch { return null; }
    }
    return null;
  })());

  kindergartens = signal<Kindergarten[]>([]);

  schedules = signal<ScheduleItem[]>([
    {
      id: 's1',
      kindergartenId: 'k1',
      date: '2026-11-02',
      day: 'Monday',
      timeSlot: '08:00 - 09:00',
      activityName: 'Morning Circle & Welcome Songs',
      description: 'Greeting each other, calendar review, and warm-up songs.',
      teacherName: 'Bob Teacher'
    }
  ]);

  payments = signal<PaymentTransaction[]>([
    {
      id: 'p1',
      parentId: 'u4',
      childName: 'Leo Parent',
      kindergartenName: 'Sunshine Little Stars Kinder',
      amount: 350,
      date: '2026-11-01',
      status: 'Paid',
      stripePaymentId: 'pi_3Mxyz123987'
    }
  ]);

  childRegistrations = signal<ChildRegistration[]>([
    {
      id: 'cr1',
      childName: 'Leo Parent',
      parentId: 'u4',
      kindergartenId: 'k1',
      plan: 'Premium',
      status: 'Enrolled',
      registrationDate: '2026-11-01'
    }
  ]);

  clubs = signal<Club[]>([
    {
      id: 'cl1',
      kindergartenId: 'k1',
      name: 'Little Mozart Music Club',
      description: 'Introduce children to rhythm and elementary musical instruments.',
      schedule: 'Every Tuesday 14:00',
      category: 'Arts & Music',
      instructor: 'Bob Teacher'
    }
  ]);

  events = signal<KindergartenEvent[]>([
    {
      id: 'ev1',
      kindergartenId: 'k1',
      title: 'December Winter Wonderland Gala',
      description: 'Annual festive celebration with games, songs, and gifts.',
      eventDate: '2026-12-20',
      month: 'December 2026'
    }
  ]);

  eventParticipants = signal<EventParticipant[]>([
    {
      id: 'ep1',
      eventId: 'ev1',
      childName: 'Leo Parent',
      parentId: 'u4',
      registrationDate: '2026-11-02'
    }
  ]);

  stripePublishableKey = signal<string>(localStorage.getItem('stripe_pub_key') || 'pk_test_stripe');
  stripeSecretKey = signal<string>(localStorage.getItem('stripe_sec_key') || 'sk_test_51UhErF2NMj67YX4OC7zW35YkeQp7Nee8E6IVyVCEO3IqP4WTnll8g8SqIdnO3gi5srdDj5OK2H08RWtcJCkmsdds006IgJpUnf');

  setStripePublishableKey(key: string) {
    this.stripePublishableKey.set(key);
    localStorage.setItem('stripe_pub_key', key);
    this.showToast('Stripe Publishable Key updated successfully!', 'success');
  }

  setStripeSecretKey(secret: string) {
    this.stripeSecretKey.set(secret);
    localStorage.setItem('stripe_sec_key', secret);
    this.showToast('Stripe Secret Key configured successfully!', 'success');
  }

  currentTheme = signal<'dark' | 'light' | 'sunset' | 'forest'>('dark');
  toastMessage = signal<string | null>(null);
  toastType = signal<'success' | 'error' | 'info'>('info');

  showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    this.toastMessage.set(message);
    this.toastType.set(type);
    setTimeout(() => {
      if (this.toastMessage() === message) {
        this.toastMessage.set(null);
      }
    }, 4000);
  }

  constructor() {
    this.fetchAllData();
  }

  fetchAllData() {
    // Fetch Kindergartens
    this.http.get<Kindergarten[]>(`http://localhost:5000/api/Kindergartens/GetAll`).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.kindergartens.set(data);
        }
      },
      error: (err) => console.warn('Could not fetch kindergartens from API, using fallback.', err)
    });

    // Fetch Users
    this.http.get<User[]>(`${this.apiUrl}/auth/users`).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.users.set(data);
          // Set currentUser to first user if not set
          if (!this.currentUser() && data.length > 0) {
            this.currentUser.set(data[0]);
          }
        }
      },
      error: (err) => console.warn('Could not fetch users from API, using fallback.', err)
    });

    // Fetch Schedules
    this.http.get<ScheduleItem[]>(`${this.apiUrl}/schedules`).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.schedules.set(data);
        }
      },
      error: (err) => console.warn('Could not fetch schedules from API, using fallback.', err)
    });

    // Fetch Payments
    this.http.get<PaymentTransaction[]>(`${this.apiUrl}/payments`).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.payments.set(data);
        }
      },
      error: (err) => console.warn('Could not fetch payments from API, using fallback.', err)
    });
  }

  switchUser(user: User) {
    localStorage.setItem('current_user', JSON.stringify(user));
    this.currentUser.set(user);
  }

  setTheme(theme: 'dark' | 'light' | 'sunset' | 'forest') {
    this.currentTheme.set(theme);
  }

  addUser(user: User) {
    this.users.update(list => [...list, user]);
  }

  deleteUser(id: string) {
    this.http.delete(`${this.apiUrl}/users/${id}`).subscribe({
      next: () => {
        this.users.update(list => list.filter(u => u.id !== id));
      },
      error: () => {
        // Fallback local deletion if API endpoint fails
        this.users.update(list => list.filter(u => u.id !== id));
      }
    });
  }

  addKindergarten(k: Kindergarten) {
    this.http.post<Kindergarten>(`${this.apiUrl}/kindergartens`, k).subscribe({
      next: (saved) => {
        this.kindergartens.update(list => [saved || k, ...list]);
      },
      error: () => {
        this.kindergartens.update(list => [k, ...list]);
      }
    });
  }

  addSchedule(s: ScheduleItem) {
    this.http.post<ScheduleItem>(`${this.apiUrl}/schedules`, s).subscribe({
      next: (saved) => {
        this.schedules.update(list => [...list, saved || s]);
      },
      error: () => {
        this.schedules.update(list => [...list, s]);
      }
    });
  }

  deleteSchedule(id: string) {
    this.http.delete(`${this.apiUrl}/schedules/${id}`).subscribe({
      next: () => {
        this.schedules.update(list => list.filter(s => s.id !== id));
      },
      error: () => {
        this.schedules.update(list => list.filter(s => s.id !== id));
      }
    });
  }

  addPayment(p: PaymentTransaction) {
    this.http.post<PaymentTransaction>(`${this.apiUrl}/payments`, p).subscribe({
      next: (saved) => {
        this.payments.update(list => [saved || p, ...list]);
      },
      error: () => {
        this.payments.update(list => [p, ...list]);
      }
    });
  }

  registerChild(reg: ChildRegistration) {
    this.childRegistrations.update(list => [reg, ...list]);
    this.showToast(`Successfully registered ${reg.childName}!`, 'success');
  }

  addClub(club: Club) {
    this.clubs.update(list => [club, ...list]);
    this.showToast(`Club "${club.name}" created successfully!`, 'success');
  }

  deleteClub(id: string) {
    this.clubs.update(list => list.filter(c => c.id !== id));
    this.showToast('Club removed successfully.', 'info');
  }

  addEvent(event: KindergartenEvent) {
    this.events.update(list => [event, ...list]);
    this.showToast(`Monthly event "${event.title}" scheduled successfully!`, 'success');
  }

  deleteEvent(id: string) {
    this.events.update(list => list.filter(e => e.id !== id));
    this.showToast('Event removed successfully.', 'info');
  }

  registerForEvent(participant: EventParticipant) {
    this.eventParticipants.update(list => [participant, ...list]);
    this.showToast(`Registered ${participant.childName} for the monthly event!`, 'success');
  }
}
