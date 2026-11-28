export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'owner' | 'teacher' | 'parent';
  region?: string;
  subscriptionStatus?: 'active' | 'inactive';
  childName?: string;
}

export interface Kindergarten {
  id: string;
  name: string;
  region: string;
  address: string;
  subscriptionPlan: 'Basic' | 'Standard' | 'Premium';
  photoUrl: string;
  description: string;
  activities: string[];
  ownerId: string;
  lat?: number;
  lng?: number;
}

export interface ScheduleItem {
  id: string;
  kindergartenId: string;
  childId?: string;
  date?: string; // e.g. "2026-11-28"
  day: string; // e.g. "Monday", "Tuesday", etc.
  timeSlot: string; // e.g. "08:00 - 09:00"
  activityName: string;
  description: string;
  teacherName: string;
}

export interface PaymentTransaction {
  id: string;
  parentId: string;
  childName: string;
  kindergartenName: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Pending';
  stripePaymentId: string;
}
