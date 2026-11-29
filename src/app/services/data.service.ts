import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { User, Kindergarten, ScheduleItem, PaymentTransaction } from '../models/kindergarten.model';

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

  currentUser = signal<User>({ id: 'u4', name: 'Charlie Parent', email: 'parent@kinder.com', role: 'parent', region: 'North District', childName: 'Leo Parent' });

  kindergartens = signal<Kindergarten[]>([
    {
      id: 'k1',
      name: 'Sunshine Little Stars Kinder',
      region: 'North District',
      address: '123 Sunshine Blvd, North District',
      subscriptionPlan: 'Premium',
      photoUrl: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop&q=80',
      description: 'A vibrant kindergarten focusing on Montessori learning, arts, and outdoor play.',
      activities: ['Drawing & Painting', 'Music & Rhythm', 'Outdoor Playground', 'Early Math'],
      ownerId: 'u2',
      lat: 37.7749,
      lng: -122.4194
    }
  ]);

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
    this.http.get<Kindergarten[]>(`${this.apiUrl}/kindergartens`).subscribe({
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
}
