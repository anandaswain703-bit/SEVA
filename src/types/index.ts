export type ThemeMode = 'light' | 'dark';

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'or'
  | 'bn'
  | 'mr'
  | 'gu'
  | 'pa'
  | 'ta'
  | 'te'
  | 'kn'
  | 'ml'
  | 'as'
  | 'ur';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  locale: string;
  rtl?: boolean;
}

export type UserRole = 'guest' | 'customer' | 'professional' | 'admin';

export type AdminRole =
  | 'Super Admin'
  | 'Admin'
  | 'Verification Manager'
  | 'Support Manager'
  | 'Finance Manager'
  | 'Moderator';

export type VerificationStatus = 'Pending Verification' | 'Verified' | 'Rejected' | 'Under Review';

export type BookingStatus =
  | 'Pending'
  | 'Accepted'
  | 'Rejected'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'Disputed';

export type CommunityStatus = 'Open' | 'Volunteer Assigned' | 'In Progress' | 'Completed' | 'Closed';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  preferredLanguage: LanguageCode;
  role: UserRole;
  adminRole?: AdminRole;
  emailVerified: boolean;
  phoneVerified: boolean;
  joinedAt: string;
  avatarInitials: string;
  blockedUserIds: string[];
  savedProfessionalIds: string[];
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  popular: boolean;
  sampleStartingPrice: number;
}

export interface ProfessionalProfile {
  id: string;
  userId: string;
  fullName: string;
  profession: string;
  categorySlug: string;
  avatarUrl?: string;
  avatarInitials: string;
  city: string;
  state: string;
  address: string;
  workingLocations: string[];
  experienceYears: number;
  skills: string[];
  bio: string;
  startingPrice: number;
  verificationStatus: VerificationStatus;
  verifiedDate?: string;
  rating: number | null;
  reviewCount: number;
  availabilityDays: string[];
  availabilitySlots: string[];
  languages: string[];
  documentsSubmitted: string[];
  payoutOnboardingStatus: 'Not Started' | 'Pending Gateway KYC' | 'Ready';
  isDemoData: boolean;
}

export interface ServiceListing {
  id: string;
  professionalId: string;
  categorySlug: string;
  title: string;
  description: string;
  price: number;
  durationMinutes: number;
  city: string;
  isActive: boolean;
  includes: string[];
  isDemoData: boolean;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  professionalId: string;
  professionalName: string;
  customerId: string;
  customerName: string;
  date: string;
  timeSlot: string;
  location: string;
  notes: string;
  baseAmount: number;
  platformCommission: number; // 2% configurable
  gatewayFee: number;
  gstAmount: number;
  totalAmount: number;
  professionalEarnings: number;
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'PayLater';
  paymentState: 'Pending Gateway' | 'Authorized (Preview)' | 'Refunded' | 'Failed';
  status: BookingStatus;
  createdAt: string;
  isDemoData: boolean;
}

export interface CommunityHelpRequest {
  id: string;
  type: 'Request Free Help' | 'Offer Free Help' | 'Community Announcement';
  title: string;
  description: string;
  category: string;
  city: string;
  state: string;
  locality: string;
  postedBy: string;
  postedById: string;
  postedAt: string;
  preferredDate: string;
  status: CommunityStatus;
  volunteersCount: number;
  isFree: true;
  reportedCount: number;
  isDemoData: boolean;
}

export interface MessageThread {
  id: string;
  bookingId?: string;
  participantName: string;
  participantRole: 'Customer' | 'Professional' | 'Support';
  participantId: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  messages: {
    id: string;
    senderId: string;
    senderName: string;
    text: string;
    timestamp: string;
    read: boolean;
  }[];
}

export interface AppNotification {
  id: string;
  type: 'Booking' | 'Payment' | 'Verification' | 'Community' | 'Announcement';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  targetPath?: string;
}

export interface ReviewItem {
  id: string;
  professionalId: string;
  professionalName: string;
  customerName: string;
  city: string;
  serviceTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
  consentedForDisplay: boolean;
  isDemoData: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: 'Booking Dispute' | 'Payment & Refund' | 'Verification' | 'Abuse Report' | 'General';
  raisedBy: string;
  status: 'Open' | 'In Review' | 'Resolved';
  priority: 'Standard' | 'High';
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorRole: AdminRole | 'System';
  action: string;
  target: string;
  timestamp: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}
