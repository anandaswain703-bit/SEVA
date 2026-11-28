import communityImage from '../assets/images/community_help_banner_1795894199057.jpg';
import heroImage from '../assets/images/hero_seva_community_1795894197875.jpg';
import {
  AppNotification,
  AuditLogEntry,
  Booking,
  CommunityHelpRequest,
  MessageThread,
  ProfessionalProfile,
  ReviewItem,
  ServiceCategory,
  ServiceListing,
  SupportTicket,
  UserAccount,
} from '../types';

export const HERO_IMAGE = heroImage;
export const COMMUNITY_IMAGE = communityImage;

export const INDIAN_STATES_CITIES: Record<string, string[]> = {
  Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
  Odisha: ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Puri'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
  Delhi: ['New Delhi', 'South Delhi', 'Dwarka', 'Rohini'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli'],
  Telangana: ['Hyderabad', 'Warangal', 'Secunderabad'],
  'West Bengal': ['Kolkata', 'Howrah', 'Siliguri', 'Durgapur'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
  Kerala: ['Kochi', 'Thiruvananthapuram', 'Kozhikode'],
  Punjab: ['Chandigarh', 'Ludhiana', 'Amritsar'],
  Assam: ['Guwahati', 'Dibrugarh', 'Silchar'],
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: 'cat-1', slug: 'electrician', name: 'Electrician', description: 'Wiring, MCB panels, inverter setup, fan & appliance installation.', iconName: 'Zap', popular: true, sampleStartingPrice: 299 },
  { id: 'cat-2', slug: 'plumber', name: 'Plumber', description: 'Leakage repair, tap fitting, pipeline maintenance & motor servicing.', iconName: 'Droplets', popular: true, sampleStartingPrice: 249 },
  { id: 'cat-3', slug: 'carpenter', name: 'Carpenter', description: 'Furniture repair, hinge alignment, modular assembly & custom woodwork.', iconName: 'Hammer', popular: true, sampleStartingPrice: 349 },
  { id: 'cat-4', slug: 'home-cleaning', name: 'Home Cleaning', description: 'Deep kitchen sanitization, bathroom descaling & full home upkeep.', iconName: 'Sparkles', popular: true, sampleStartingPrice: 499 },
  { id: 'cat-5', slug: 'ac-repair', name: 'AC Repair', description: 'Split & window AC servicing, gas refill check & seasonal tune-ups.', iconName: 'Wind', popular: true, sampleStartingPrice: 449 },
  { id: 'cat-6', slug: 'painting', name: 'Painting', description: 'Interior wall painting, damp-proofing & waterproof exterior coats.', iconName: 'Paintbrush', popular: true, sampleStartingPrice: 1200 },
  { id: 'cat-7', slug: 'computer-repair', name: 'Computer Repair', description: 'Laptop diagnostics, SSD upgrades, OS setup & home Wi-Fi routing.', iconName: 'Laptop', popular: true, sampleStartingPrice: 399 },
  { id: 'cat-8', slug: 'tutoring', name: 'Tutoring', description: 'Mathematics, Science, CBSE/ICSE coaching & spoken language mentoring.', iconName: 'BookOpen', popular: true, sampleStartingPrice: 450 },
  { id: 'cat-9', slug: 'photography', name: 'Photography', description: 'Family portraits, local events, product shoots & candid documentation.', iconName: 'Camera', popular: false, sampleStartingPrice: 1500 },
  { id: 'cat-10', slug: 'video-editing', name: 'Video Editing', description: 'Event highlight reels, educational course cuts & creator post-production.', iconName: 'Film', popular: false, sampleStartingPrice: 800 },
  { id: 'cat-11', slug: 'graphic-design', name: 'Graphic Design', description: 'Local business branding, print flyers, menus & digital identity kits.', iconName: 'Palette', popular: false, sampleStartingPrice: 750 },
  { id: 'cat-12', slug: 'delivery-assistance', name: 'Delivery Assistance', description: 'Local parcel dispatch, elder medicine pickup & neighbourhood errands.', iconName: 'Package', popular: false, sampleStartingPrice: 149 },
  { id: 'cat-13', slug: 'gardening', name: 'Gardening', description: 'Balcony terrace gardens, pruning, soil nourishment & seasonal planting.', iconName: 'Sprout', popular: false, sampleStartingPrice: 350 },
  { id: 'cat-14', slug: 'beauty-services', name: 'Beauty Services', description: 'At-home grooming, hair styling & certified wellness care.', iconName: 'Scissors', popular: false, sampleStartingPrice: 499 },
  { id: 'cat-15', slug: 'other-services', name: 'Other Services', description: 'Tailoring, notary prep, appliance moving & verified local tasks.', iconName: 'Briefcase', popular: false, sampleStartingPrice: 250 },
];

export const DEMO_USERS: UserAccount[] = [
  {
    id: 'user-cust-1',
    fullName: 'Ananya Deshmukh',
    email: 'ananya.demo@seva.example',
    phone: '+91 98200 11223',
    state: 'Karnataka',
    city: 'Bengaluru',
    preferredLanguage: 'en',
    role: 'customer',
    emailVerified: true,
    phoneVerified: true,
    joinedAt: '2026-06-14',
    avatarInitials: 'AD',
    blockedUserIds: [],
    savedProfessionalIds: [],
  },
  {
    id: 'user-admin-1',
    fullName: 'Vikramjit Patnaik',
    email: 'admin.demo@seva.example',
    phone: '+91 94370 90112',
    state: 'Odisha',
    city: 'Bhubaneswar',
    preferredLanguage: 'or',
    role: 'admin',
    adminRole: 'Super Admin',
    emailVerified: true,
    phoneVerified: true,
    joinedAt: '2026-01-10',
    avatarInitials: 'VP',
    blockedUserIds: [],
    savedProfessionalIds: [],
  },
];

export const DEMO_PROFESSIONALS: ProfessionalProfile[] = [];

export const DEMO_SERVICES: ServiceListing[] = [];

export const DEMO_BOOKINGS: Booking[] = [];

export const DEMO_COMMUNITY_REQUESTS: CommunityHelpRequest[] = [
  {
    id: 'CH-101',
    type: 'Request Free Help',
    title: 'Assistance picking up monthly medicines for senior couple',
    description: 'Looking for a neighbour near Indiranagar 80ft Road who can pick up a pre-paid pharmacy packet and drop it at our ground-floor gate.',
    category: 'Elder Support',
    city: 'Bengaluru',
    state: 'Karnataka',
    locality: 'Indiranagar 80ft Road',
    postedBy: 'Smt. Kamala Rao',
    postedById: 'user-senior-1',
    postedAt: '2026-11-27',
    preferredDate: '2026-11-29',
    status: 'Open',
    volunteersCount: 1,
    isFree: true,
    reportedCount: 0,
    isDemoData: true,
  },
  {
    id: 'CH-102',
    type: 'Offer Free Help',
    title: 'Free weekend basic smartphone & UPI safety workshop for elders',
    description: 'I can host a 1-hour community session at Saheed Nagar Park teaching seniors how to spot scam links and use digital health cards safely.',
    category: 'Digital Literacy',
    city: 'Bhubaneswar',
    state: 'Odisha',
    locality: 'Saheed Nagar',
    postedBy: 'Bhubaneswar Digital Volunteers',
    postedById: 'user-vol-1',
    postedAt: '2026-11-25',
    preferredDate: '2026-12-06',
    status: 'Open',
    volunteersCount: 4,
    isFree: true,
    reportedCount: 0,
    isDemoData: true,
  },
  {
    id: 'CH-103',
    type: 'Request Free Help',
    title: 'NCERT Class 10 Science textbooks needed for neighbourhood study circle',
    description: 'If any student has last year’s clean Class 10 Science and Maths textbooks to donate, our community reading room would gladly put them to use.',
    category: 'Education & Books',
    city: 'Pune',
    state: 'Maharashtra',
    locality: 'Kothrud',
    postedBy: 'Rohan Kulkarni',
    postedById: 'user-vol-2',
    postedAt: '2026-11-24',
    preferredDate: '2026-12-03',
    status: 'Volunteer Assigned',
    volunteersCount: 2,
    isFree: true,
    reportedCount: 0,
    isDemoData: true,
  },
  {
    id: 'CH-104',
    type: 'Community Announcement',
    title: 'Sunday morning lakefront clean-up & sapling drive',
    description: 'Residents of Adyar and Besant Nagar are meeting at 7:00 AM with reusable gloves and cloth bags. Water refills provided.',
    category: 'Environment',
    city: 'Chennai',
    state: 'Tamil Nadu',
    locality: 'Adyar',
    postedBy: 'Adyar Civic Volunteers',
    postedById: 'user-vol-3',
    postedAt: '2026-11-26',
    preferredDate: '2026-11-30',
    status: 'Open',
    volunteersCount: 14,
    isFree: true,
    reportedCount: 0,
    isDemoData: true,
  },
];

export const DEMO_MESSAGES: MessageThread[] = [];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-2',
    type: 'Community',
    title: 'New volunteer response nearby',
    description: 'A volunteer in Indiranagar offered to assist with CH-101.',
    timestamp: 'Yesterday',
    read: false,
    targetPath: '/community/CH-101',
  },
  {
    id: 'notif-3',
    type: 'Announcement',
    title: 'Transparent 2% Fee Policy Active',
    description: 'Free community assistance remains 0% commission across all Indian cities.',
    timestamp: '3 days ago',
    read: true,
    targetPath: '/community',
  },
];

export const DEMO_REVIEWS: ReviewItem[] = [];

export const DEMO_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-410',
    subject: 'Refund preview test on cancelled booking inquiry',
    category: 'Payment & Refund',
    raisedBy: 'Ananya Deshmukh',
    status: 'In Review',
    priority: 'High',
    createdAt: '2026-11-27',
  },
];

export const DEMO_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-01',
    actor: 'Vikramjit Patnaik',
    actorRole: 'Super Admin',
    action: 'Updated platform commission setting to 2.0%',
    target: 'Platform Billing Config',
    timestamp: '2026-11-25 10:14 IST',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How is free Community Help different from paid SEVA services?',
    a: 'Paid services connect you with registered local professionals at transparent rates with a 2% SEVA platform fee. Community Help is strictly volunteer-based neighbourly assistance—zero charges and 0% commission.',
  },
  {
    q: 'What does "Admin Verified" on a professional profile mean?',
    a: 'It means an authorised SEVA Verification Manager has reviewed the professional’s submitted identity document and declared trade credentials before listing them as verified. Verification confirms document checks were completed—always review quotes, scope, and safety guidelines before work begins.',
  },
  {
    q: 'How does the 2% SEVA platform commission work?',
    a: 'SEVA charges a flat 2% platform commission (configurable by platform governance) on eligible completed paid bookings, clearly itemised alongside applicable payment gateway charges and GST. Free community help never incurs any fee.',
  },
  {
    q: 'Are online payments live in this preview?',
    a: 'This build presents the complete frontend experience and transparent UPI / Card / Net Banking checkout interface. Live payment gateway keys and webhook settlement will be activated when backend integration is connected.',
  },
  {
    q: 'Which Indian languages does SEVA support?',
    a: 'SEVA supports English, Hindi, Odia, Bengali, Marathi, Gujarati, Punjabi, Tamil, Telugu, Kannada, Malayalam, Assamese, and Urdu with Unicode typography and localised INR formatting.',
  },
];
