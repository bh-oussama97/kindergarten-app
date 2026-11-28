import { Injectable, signal } from '@angular/core';
import { User, Kindergarten, ScheduleItem, PaymentTransaction } from '../models/kindergarten.model';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  // Mock users
  users = signal<User[]>([
    { id: 'u1', name: 'Admin User', email: 'admin@kinder.com', role: 'admin', region: 'Downtown' },
    { id: 'u2', name: 'Alice Owner', email: 'owner@kinder.com', role: 'owner', region: 'North District', subscriptionStatus: 'active' },
    { id: 'u3', name: 'Bob Teacher', email: 'teacher@kinder.com', role: 'teacher', region: 'North District' },
    { id: 'u4', name: 'Charlie Parent', email: 'parent@kinder.com', role: 'parent', region: 'North District', childName: 'Leo Parent' },
  ]);

  // Current logged in user (can be switched via header for demo purposes)
  currentUser = signal<User>({ id: 'u4', name: 'Charlie Parent', email: 'parent@kinder.com', role: 'parent', region: 'North District', childName: 'Leo Parent' });

  // Mock Kindergartens with coordinates / region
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
    },
    {
      id: 'k2',
      name: 'Happy Kids Academy',
      region: 'East Suburbs',
      address: '456 Garden St, East Suburbs',
      subscriptionPlan: 'Standard',
      photoUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=600&auto=format&fit=crop&q=80',
      description: 'Nurturing environment with bilingual classes and advanced motor skill workshops.',
      activities: ['Bilingual Storytime', 'Block Building', 'Yoga for Kids', 'Gardening'],
      ownerId: 'u2',
      lat: 37.7833,
      lng: -122.4167
    },
    {
      id: 'k3',
      name: 'Tiny Tots Discovery Center',
      region: 'Downtown',
      address: '789 Central Ave, Downtown',
      subscriptionPlan: 'Basic',
      photoUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80',
      description: 'Cozy and creative learning space right in the heart of the city.',
      activities: ['Sensory Play', 'Puppet Show', 'Number Songs', 'Nap Time'],
      ownerId: 'u2',
      lat: 37.7600,
      lng: -122.4400
    },
    {
      id: 'k4',
      name: 'Rainbow Valley Preschool',
      region: 'North District',
      address: '321 Pinecrest Road, North District',
      subscriptionPlan: 'Standard',
      photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
      description: 'Focuses on creative imagination, nature exploration, and social-emotional growth.',
      activities: ['Nature Walks', 'Clay Modeling', 'Story Drama', 'Acoustic Music'],
      ownerId: 'u2',
      lat: 37.7900,
      lng: -122.4250
    },
    {
      id: 'k5',
      name: 'Little Einsteins Learning Hub',
      region: 'East Suburbs',
      address: '88 Oakridge Way, East Suburbs',
      subscriptionPlan: 'Premium',
      photoUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=80',
      description: 'STEM-inspired kindergarten encouraging curiosity, building, and logical thinking.',
      activities: ['Junior Coding', 'Robotics Blocks', 'Science Experiments', 'Chess for Kids'],
      ownerId: 'u2',
      lat: 37.7700,
      lng: -122.4050
    },
    {
      id: 'k6',
      name: 'Crescent Moon Kindergarten',
      region: 'Downtown',
      address: '55 Metropolitan Blvd, Downtown',
      subscriptionPlan: 'Basic',
      photoUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=600&auto=format&fit=crop&q=80',
      description: 'Warm community-centric daycare and early kindergarten with flexible hours.',
      activities: ['Puppetry', 'Baking & Cooking', 'Phonics & Speech', 'Water Play'],
      ownerId: 'u2',
      lat: 37.7500,
      lng: -122.4300
    },
    {
      id: 'k7',
      name: 'Global Kids Academy',
      region: 'North District',
      address: '702 Horizon Blvd, North District',
      subscriptionPlan: 'Premium',
      photoUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=600&auto=format&fit=crop&q=80',
      description: 'International kindergarten with multilingual immersion and global culture programs.',
      activities: ['French Basics', 'Global Dance', 'Ecology Projects', 'Orff Music'],
      ownerId: 'u2',
      lat: 37.7810,
      lng: -122.4320
    },
    {
      id: 'k8',
      name: 'Meadow Brook Nursery',
      region: 'East Suburbs',
      address: '14 Riverbend Lane, East Suburbs',
      subscriptionPlan: 'Standard',
      photoUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80',
      description: 'Tranquil countryside setting focused on nature learning, farm animals, and crafts.',
      activities: ['Flower Planting', 'Pottery', 'Storytelling Circle', 'Nature Crafts'],
      ownerId: 'u2',
      lat: 37.7650,
      lng: -122.3980
    },
    {
      id: 'k9',
      name: 'Starlight Premier Kindergarten',
      region: 'Downtown',
      address: '900 Grand Avenue, Downtown',
      subscriptionPlan: 'Premium',
      photoUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=80',
      description: 'State-of-the-art facility featuring interactive smartboards and physical agility training.',
      activities: ['Smartboard Learning', 'Gymnastics', 'Little Chefs', 'Chess Club'],
      ownerId: 'u2',
      lat: 37.7550,
      lng: -122.4150
    },
    {
      id: 'k10',
      name: 'Sunflower Early Learning',
      region: 'North District',
      address: '411 Blossom Street, North District',
      subscriptionPlan: 'Basic',
      photoUrl: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&auto=format&fit=crop&q=80',
      description: 'Friendly neighborhood preschool centered around foundational literacy and play.',
      activities: ['Alphabet Songs', 'Finger Paints', 'Sand Play', 'Puzzle Solving'],
      ownerId: 'u2',
      lat: 37.7950,
      lng: -122.4100
    }
  ]);

  // Mock Schedule Items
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
    },
    {
      id: 's2',
      kindergartenId: 'k1',
      date: '2026-11-02',
      day: 'Monday',
      timeSlot: '09:00 - 10:30',
      activityName: 'Creative Arts & Painting',
      description: 'Watercolors and finger painting with nature themes.',
      teacherName: 'Bob Teacher'
    },
    {
      id: 's3',
      kindergartenId: 'k1',
      date: '2026-11-02',
      day: 'Monday',
      timeSlot: '10:30 - 11:30',
      activityName: 'Outdoor Playground & Motor Skills',
      description: 'Running, climbing, and sliding in the safe padded yard.',
      teacherName: 'Bob Teacher'
    },
    {
      id: 's4',
      kindergartenId: 'k1',
      date: '2026-11-03',
      day: 'Tuesday',
      timeSlot: '08:30 - 10:00',
      activityName: 'Early Math & Counting Cubes',
      description: 'Interactive counting games using colorful wooden blocks.',
      teacherName: 'Bob Teacher'
    },
    {
      id: 's5',
      kindergartenId: 'k1',
      date: '2026-11-28',
      day: 'Saturday',
      timeSlot: '10:00 - 11:30',
      activityName: 'Weekend Storytime & Puppet Show',
      description: 'Special interactive storytelling session with puppet characters.',
      teacherName: 'Bob Teacher'
    }
  ]);

  // Mock Payments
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

  // Methods
  switchUser(user: User) {
    this.currentUser.set(user);
  }

  // Theme signal: 'dark' | 'light' | 'sunset' | 'forest'
  currentTheme = signal<'dark' | 'light' | 'sunset' | 'forest'>('dark');

  setTheme(theme: 'dark' | 'light' | 'sunset' | 'forest') {
    this.currentTheme.set(theme);
  }

  addUser(user: User) {
    this.users.update(list => [...list, user]);
  }

  deleteUser(id: string) {
    this.users.update(list => list.filter(u => u.id !== id));
  }

  addKindergarten(k: Kindergarten) {
    this.kindergartens.update(list => [k, ...list]);
  }

  addSchedule(s: ScheduleItem) {
    this.schedules.update(list => [...list, s]);
  }

  deleteSchedule(id: string) {
    this.schedules.update(list => list.filter(s => s.id !== id));
  }

  addPayment(p: PaymentTransaction) {
    this.payments.update(list => [p, ...list]);
  }
}
