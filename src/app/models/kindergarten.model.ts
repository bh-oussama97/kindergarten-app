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
  teacherName: string | undefined;
}

export interface PaymentTransaction {
  id: string;
  parentId: string | undefined;
  childName: string;
  kindergartenName: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Pending';
  stripePaymentId: string;
}

export interface ChildRegistration {
  id: string;
  childName: string;
  parentId: string;
  kindergartenId: string;
  plan: 'Basic' | 'Standard' | 'Premium';
  status: 'Enrolled' | 'Pending';
  registrationDate: string;
}

export interface Club {
  id: string;
  kindergartenId: string;
  name: string;
  description: string;
  schedule: string;
  category: string;
  instructor: string;
}

export interface KindergartenEvent {
  id: string;
  kindergartenId: string;
  title: string;
  description: string;
  eventDate: string; // e.g. "2026-12-15" (Once a month)
  month: string; // e.g. "December 2026"
}

export interface EventParticipant {
  id: string;
  eventId: string;
  childName: string;
  parentId: string;
  registrationDate: string;
}
