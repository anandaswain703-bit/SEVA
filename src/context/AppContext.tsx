import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEMO_AUDIT_LOGS,
  DEMO_BOOKINGS,
  DEMO_COMMUNITY_REQUESTS,
  DEMO_MESSAGES,
  DEMO_NOTIFICATIONS,
  DEMO_PROFESSIONALS,
  DEMO_REVIEWS,
  DEMO_SERVICES,
  DEMO_SUPPORT_TICKETS,
  DEMO_USERS,
  SERVICE_CATEGORIES,
} from '../data/demoData';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../firebase';
import { getT, SUPPORTED_LANGUAGES, TranslationDictionary } from '../i18n/translations';
import {
  AdminRole,
  AppNotification,
  AuditLogEntry,
  Booking,
  BookingStatus,
  CommunityHelpRequest,
  LanguageCode,
  MessageThread,
  ProfessionalProfile,
  ReviewItem,
  ServiceCategory,
  ServiceListing,
  SupportTicket,
  ThemeMode,
  ToastMessage,
  UserAccount,
  UserRole,
  VerificationStatus,
} from '../types';

interface AppContextValue {
  route: string;
  navigate: (path: string) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  announcementVisible: boolean;
  dismissAnnouncement: () => void;

  // Auth & Firebase Session
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  needsEmailVerification: boolean;
  currentUser: UserAccount | null;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signInWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signUpWithEmail: (data: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    state: string;
    city: string;
    preferredLanguage: LanguageCode;
  }) => Promise<{ ok: boolean; error?: string; needsVerification?: boolean }>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  sendResetPasswordEmail: (email: string) => Promise<{ ok: boolean; error?: string }>;
  loginDemoRole: (role: Exclude<UserRole, 'guest'>, adminRole?: AdminRole) => void;
  updateUserProfile: (updates: Partial<UserAccount>) => Promise<void>;
  logout: () => Promise<void>;

  // Data Entities
  categories: ServiceCategory[];
  professionals: ProfessionalProfile[];
  firestoreProIds: Set<string>;
  services: ServiceListing[];
  bookings: Booking[];
  communityRequests: CommunityHelpRequest[];
  messages: MessageThread[];
  notifications: AppNotification[];
  reviews: ReviewItem[];
  users: UserAccount[];
  supportTickets: SupportTicket[];
  auditLogs: AuditLogEntry[];
  commissionRatePercent: number;
  setCommissionRatePercent: (rate: number) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;

  // Mutations
  createBooking: (input: {
    serviceId: string;
    date: string;
    timeSlot: string;
    location: string;
    notes: string;
    paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'PayLater';
  }) => { ok: boolean; error?: string; booking?: Booking };
  updateBookingStatus: (bookingId: string, nextStatus: BookingStatus) => void;
  registerProfessional: (input: {
    fullName: string;
    phone: string;
    email: string;
    state: string;
    city: string;
    address: string;
    categorySlug: string;
    profession: string;
    skills: string[];
    experienceYears: number;
    bio: string;
    startingPrice: number;
    availabilityDays: string[];
    availabilitySlots: string[];
    workingLocations: string[];
    documentsSubmitted: string[];
  }) => ProfessionalProfile;
  addServiceListing: (input: Omit<ServiceListing, 'id' | 'isDemoData' | 'isActive'>) => void;
  toggleProfessionalAvailability: (proId: string, day: string) => void;
  adminUpdateVerification: (proId: string, status: VerificationStatus, note?: string) => void;
  createCommunityRequest: (input: {
    type: CommunityHelpRequest['type'];
    title: string;
    description: string;
    category: string;
    city: string;
    state: string;
    locality: string;
    preferredDate: string;
  }) => CommunityHelpRequest;
  volunteerForCommunityRequest: (reqId: string) => void;
  reportCommunityRequest: (reqId: string, reason: string) => void;
  toggleSaveProfessional: (proId: string) => void;
  sendMessage: (threadId: string, text: string) => void;
  startConversationWithPro: (proId: string) => string;
  blockParticipant: (participantId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resolveSupportTicket: (id: string) => void;
  submitReview: (input: { professionalId: string; serviceTitle: string; rating: number; comment: string; consented: boolean }) => void;
  exportCsv: (filename: string, headers: string[], rows: (string | number)[][]) => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readHashRoute(): string {
  const hash = window.location.hash;
  if (!hash || hash === '#') return '/';
  return hash.startsWith('#') ? hash.slice(1) : hash;
}

function makeInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 4) || 'SE'
  );
}

function safeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_\-]/g, '');
}

function formatFirestoreDate(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString().slice(0, 10);
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString().slice(0, 10);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<string>(() => readHashRoute());
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('seva_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('seva_lang') as LanguageCode;
      return SUPPORTED_LANGUAGES.some((l) => l.code === saved) ? saved : 'en';
    } catch {
      return 'en';
    }
  });
  const [announcementVisible, setAnnouncementVisible] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  const [localUsers, setLocalUsers] = useState<UserAccount[]>(DEMO_USERS);
  const [cloudUsers, setCloudUsers] = useState<UserAccount[]>([]);
  const [categories] = useState<ServiceCategory[]>(SERVICE_CATEGORIES);

  // Cloud Firestore collections
  const [publicVerifiedPros, setPublicVerifiedPros] = useState<ProfessionalProfile[]>([]);
  const [myPros, setMyPros] = useState<ProfessionalProfile[]>([]);
  const [adminAllPros, setAdminAllPros] = useState<ProfessionalProfile[]>([]);
  const [cloudServices, setCloudServices] = useState<ServiceListing[]>([]);
  const [customerBookings, setCustomerBookings] = useState<Booking[]>([]);
  const [proOwnedBookings, setProOwnedBookings] = useState<Booking[]>([]);
  const [adminAllBookings, setAdminAllBookings] = useState<Booking[]>([]);
  const [cloudCommunity, setCloudCommunity] = useState<CommunityHelpRequest[]>([]);
  const [cloudReviews, setCloudReviews] = useState<ReviewItem[]>([]);
  const [cloudNotifications, setCloudNotifications] = useState<AppNotification[]>([]);
  const [myTickets, setMyTickets] = useState<SupportTicket[]>([]);
  const [adminAllTickets, setAdminAllTickets] = useState<SupportTicket[]>([]);
  const [cloudAuditLogs, setCloudAuditLogs] = useState<AuditLogEntry[]>([]);

  const [localPros, setLocalPros] = useState<ProfessionalProfile[]>(DEMO_PROFESSIONALS);
  const [localServices, setLocalServices] = useState<ServiceListing[]>(DEMO_SERVICES);
  const [localBookings, setLocalBookings] = useState<Booking[]>(DEMO_BOOKINGS);
  const [localCommunity, setLocalCommunity] = useState<CommunityHelpRequest[]>(DEMO_COMMUNITY_REQUESTS);
  const [localReviews, setLocalReviews] = useState<ReviewItem[]>(DEMO_REVIEWS);
  const [localNotifications, setLocalNotifications] = useState<AppNotification[]>(DEMO_NOTIFICATIONS);
  const [localTickets, setLocalTickets] = useState<SupportTicket[]>(DEMO_SUPPORT_TICKETS);

  const [messages, setMessages] = useState<MessageThread[]>(DEMO_MESSAGES);
  const [localAuditLogs, setLocalAuditLogs] = useState<AuditLogEntry[]>(DEMO_AUDIT_LOGS);
  const [commissionRatePercent, setCommissionRatePercentState] = useState<number>(2);
  const [recentSearches, setRecentSearches] = useState<string[]>(['Electrician Bengaluru', 'Home Tutoring', 'AC Repair Pune']);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('seva_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.code === language);
    document.documentElement.lang = language;
    document.documentElement.dir = langObj?.rtl ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('seva_lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    window.location.hash = `#${normalized}`;
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const showToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Sync authenticated Firebase user profile to Firestore
  const syncUserDocsFromFirebase = useCallback(
    async (fbUser: FirebaseUser, fallbackMeta?: { fullName?: string; phone?: string; state?: string; city?: string; preferredLanguage?: LanguageCode }) => {
      const uid = fbUser.uid;
      const privateRef = doc(db, 'users', uid, 'private', 'info');
      const publicRef = doc(db, 'users', uid);

      let privateData: Record<string, unknown> | null = null;
      try {
        const privSnap = await getDoc(privateRef);
        if (privSnap.exists()) {
          privateData = privSnap.data();
        } else {
          await setDoc(privateRef, {
            uid,
            email: (fbUser.email || 'user@seva.example').slice(0, 160),
            phone: (fallbackMeta?.phone || fbUser.phoneNumber || '').slice(0, 24),
            emailVerified: fbUser.emailVerified,
            phoneVerified: Boolean(fbUser.phoneNumber),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}/private/info`);
      }

      if (!fbUser.emailVerified) {
        // Public /users/{uid} write requires email_verified == true in security rules
        setCurrentUser({
          id: uid,
          fullName: fallbackMeta?.fullName || fbUser.displayName || 'SEVA Member',
          email: fbUser.email || '',
          phone: (privateData?.phone as string) || fallbackMeta?.phone || '',
          state: fallbackMeta?.state || 'Karnataka',
          city: fallbackMeta?.city || 'Bengaluru',
          preferredLanguage: fallbackMeta?.preferredLanguage || language,
          role: 'customer',
          emailVerified: false,
          phoneVerified: false,
          joinedAt: new Date().toISOString().slice(0, 10),
          avatarInitials: makeInitials(fallbackMeta?.fullName || fbUser.displayName || fbUser.email || 'SE'),
          blockedUserIds: [],
          savedProfessionalIds: [],
        });
        return;
      }

      try {
        const pubSnap = await getDoc(publicRef);
        const isBootstrappedAdmin = fbUser.email === 'anandaswain703@gmail.com';
        if (pubSnap.exists()) {
          const data = pubSnap.data();
          const loadedRole: UserRole = isBootstrappedAdmin ? 'admin' : ((data.role as UserRole) || 'customer');
          const account: UserAccount = {
            id: uid,
            fullName: String(data.fullName || fbUser.displayName || 'SEVA User'),
            email: String((privateData?.email as string) || fbUser.email || ''),
            phone: String((privateData?.phone as string) || ''),
            state: String(data.state || 'Karnataka'),
            city: String(data.city || 'Bengaluru'),
            preferredLanguage: (data.preferredLanguage as LanguageCode) || 'en',
            role: loadedRole,
            adminRole: isBootstrappedAdmin ? 'Super Admin' : undefined,
            emailVerified: fbUser.emailVerified,
            phoneVerified: Boolean(privateData?.phoneVerified),
            joinedAt: formatFirestoreDate(data.createdAt),
            avatarInitials: String(data.avatarInitials || makeInitials(String(data.fullName || 'SE'))),
            blockedUserIds: Array.isArray(data.blockedUserIds) ? (data.blockedUserIds as string[]) : [],
            savedProfessionalIds: Array.isArray(data.savedProfessionalIds) ? (data.savedProfessionalIds as string[]) : [],
          };
          setCurrentUser(account);
          setLanguageState(account.preferredLanguage);
        } else {
          const displayName = (fallbackMeta?.fullName || fbUser.displayName || fbUser.email?.split('@')[0] || 'SEVA Member').slice(0, 100);
          const initLang = fallbackMeta?.preferredLanguage || language;
          const payload = {
            uid,
            fullName: displayName,
            city: (fallbackMeta?.city || 'Bengaluru').slice(0, 80),
            state: (fallbackMeta?.state || 'Karnataka').slice(0, 80),
            preferredLanguage: initLang,
            role: isBootstrappedAdmin ? 'admin' : 'customer',
            avatarInitials: makeInitials(displayName),
            savedProfessionalIds: [],
            blockedUserIds: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(publicRef, payload);
          setCurrentUser({
            id: uid,
            fullName: displayName,
            email: fbUser.email || '',
            phone: fallbackMeta?.phone || '',
            state: payload.state,
            city: payload.city,
            preferredLanguage: initLang,
            role: payload.role as UserRole,
            adminRole: isBootstrappedAdmin ? 'Super Admin' : undefined,
            emailVerified: true,
            phoneVerified: false,
            joinedAt: new Date().toISOString().slice(0, 10),
            avatarInitials: payload.avatarInitials,
            blockedUserIds: [],
            savedProfessionalIds: [],
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
      }
    },
    [language]
  );

  // Firebase Auth state observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (fbUser) {
        try {
          await syncUserDocsFromFirebase(fbUser);
        } catch (err) {
          console.error('Failed syncing user profile:', err);
        }
      }
    });
    return () => unsubscribe();
  }, [syncUserDocsFromFirebase]);

  // 1. Public directory Firestore listeners (attached once auth state resolves)
  useEffect(() => {
    if (!authReady) return;
    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        query(collection(db, 'professionals'), where('verificationStatus', '==', 'Verified')),
        (snap) => {
          setPublicVerifiedPros(
            snap.docs.map((d) => ({
              ...(d.data() as ProfessionalProfile),
              id: d.id,
              isDemoData: false,
            }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'professionals')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'services'), where('isActive', '==', true)),
        (snap) => {
          setCloudServices(
            snap.docs.map((d) => ({ ...(d.data() as ServiceListing), id: d.id, isDemoData: false }))
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'services')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'communityRequests'), where('isFree', '==', true)),
        (snap) => {
          setCloudCommunity(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                ...(v as CommunityHelpRequest),
                id: d.id,
                postedAt: formatFirestoreDate(v.createdAt),
                isDemoData: false,
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'communityRequests')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'reviews'), where('consentedForDisplay', '==', true)),
        (snap) => {
          setCloudReviews(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                ...(v as ReviewItem),
                id: d.id,
                createdAt: formatFirestoreDate(v.createdAt),
                isDemoData: false,
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'reviews')
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady]);

  // 2. Authenticated user-private Firestore listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setMyPros([]);
      setCustomerBookings([]);
      setProOwnedBookings([]);
      setCloudNotifications([]);
      setMyTickets([]);
      return;
    }

    const uid = firebaseUser.uid;
    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        query(collection(db, 'professionals'), where('userId', '==', uid)),
        (snap) => {
          setMyPros(snap.docs.map((d) => ({ ...(d.data() as ProfessionalProfile), id: d.id, isDemoData: false })));
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'professionals')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'bookings'), where('customerId', '==', uid)),
        (snap) => {
          setCustomerBookings(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                ...(v as Booking),
                id: d.id,
                createdAt: formatFirestoreDate(v.createdAt),
                isDemoData: false,
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'bookings')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'bookings'), where('professionalOwnerUid', '==', uid)),
        (snap) => {
          setProOwnedBookings(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                ...(v as Booking),
                id: d.id,
                createdAt: formatFirestoreDate(v.createdAt),
                isDemoData: false,
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'bookings')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'notifications'), where('userId', '==', uid)),
        (snap) => {
          setCloudNotifications(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                id: d.id,
                type: v.type,
                title: v.title,
                description: v.description,
                timestamp: formatFirestoreDate(v.createdAt),
                read: Boolean(v.read),
                targetPath: v.targetPath,
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'notifications')
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, 'supportTickets'), where('raisedByUid', '==', uid)),
        (snap) => {
          setMyTickets(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                ...(v as SupportTicket),
                id: d.id,
                createdAt: formatFirestoreDate(v.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'supportTickets')
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser]);

  // 3. Verified Admin Firestore listeners (for verification queue, bookings, users, audit logs)
  useEffect(() => {
    if (!authReady || !firebaseUser || !firebaseUser.emailVerified || currentUser?.role !== 'admin') {
      setAdminAllPros([]);
      setAdminAllBookings([]);
      setAdminAllTickets([]);
      setCloudAuditLogs([]);
      setCloudUsers([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        collection(db, 'professionals'),
        (snap) => {
          setAdminAllPros(snap.docs.map((d) => ({ ...(d.data() as ProfessionalProfile), id: d.id, isDemoData: false })));
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'professionals')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'bookings'),
        (snap) => {
          setAdminAllBookings(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                ...(v as Booking),
                id: d.id,
                createdAt: formatFirestoreDate(v.createdAt),
                isDemoData: false,
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'bookings')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'supportTickets'),
        (snap) => {
          setAdminAllTickets(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                ...(v as SupportTicket),
                id: d.id,
                createdAt: formatFirestoreDate(v.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'supportTickets')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'auditLogs'),
        (snap) => {
          setCloudAuditLogs(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                id: d.id,
                actor: String(v.actor || 'Admin'),
                actorRole: (v.actorRole as AdminRole) || 'Admin',
                action: String(v.action || ''),
                target: String(v.target || ''),
                timestamp: formatFirestoreDate(v.createdAt),
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'auditLogs')
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'users'),
        (snap) => {
          setCloudUsers(
            snap.docs.map((d) => {
              const v = d.data();
              return {
                id: d.id,
                fullName: String(v.fullName || 'SEVA User'),
                email: '',
                phone: '',
                state: String(v.state || ''),
                city: String(v.city || ''),
                preferredLanguage: (v.preferredLanguage as LanguageCode) || 'en',
                role: (v.role as UserRole) || 'customer',
                emailVerified: true,
                phoneVerified: false,
                joinedAt: formatFirestoreDate(v.createdAt),
                avatarInitials: String(v.avatarInitials || 'SE'),
                blockedUserIds: Array.isArray(v.blockedUserIds) ? (v.blockedUserIds as string[]) : [],
                savedProfessionalIds: Array.isArray(v.savedProfessionalIds) ? (v.savedProfessionalIds as string[]) : [],
              };
            })
          );
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'users')
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, currentUser?.role]);

  const cloudPros = useMemo(() => {
    const map = new Map<string, ProfessionalProfile>();
    [...publicVerifiedPros, ...myPros, ...adminAllPros].forEach((p) => map.set(p.id, p));
    return Array.from(map.values());
  }, [publicVerifiedPros, myPros, adminAllPros]);

  const cloudBookings = useMemo(() => {
    const map = new Map<string, Booking>();
    [...customerBookings, ...proOwnedBookings, ...adminAllBookings].forEach((b) => map.set(b.id, b));
    return Array.from(map.values());
  }, [customerBookings, proOwnedBookings, adminAllBookings]);

  const cloudTickets = useMemo(() => {
    const map = new Map<string, SupportTicket>();
    [...myTickets, ...adminAllTickets].forEach((t) => map.set(t.id, t));
    return Array.from(map.values());
  }, [myTickets, adminAllTickets]);

  const firestoreProIds = useMemo(() => new Set(cloudPros.map((p) => p.id)), [cloudPros]);

  // Combined views
  const professionals = useMemo(() => [...cloudPros, ...localPros], [cloudPros, localPros]);
  const services = useMemo(() => [...cloudServices, ...localServices], [cloudServices, localServices]);
  const bookings = useMemo(() => [...cloudBookings, ...localBookings], [cloudBookings, localBookings]);
  const communityRequests = useMemo(() => [...cloudCommunity, ...localCommunity], [cloudCommunity, localCommunity]);
  const reviews = useMemo(() => [...cloudReviews, ...localReviews], [cloudReviews, localReviews]);
  const notifications = useMemo(
    () => (cloudNotifications.length > 0 ? cloudNotifications : localNotifications),
    [cloudNotifications, localNotifications]
  );
  const supportTickets = useMemo(() => [...cloudTickets, ...localTickets], [cloudTickets, localTickets]);
  const auditLogs = useMemo(() => [...cloudAuditLogs, ...localAuditLogs], [cloudAuditLogs, localAuditLogs]);
  const users = useMemo(() => {
    const map = new Map<string, UserAccount>();
    [...cloudUsers, ...localUsers].forEach((u) => map.set(u.id, u));
    return Array.from(map.values());
  }, [cloudUsers, localUsers]);

  const setLanguage = useCallback(
    (lang: LanguageCode) => {
      setLanguageState(lang);
      if (currentUser) {
        setCurrentUser((prev) => (prev ? { ...prev, preferredLanguage: lang } : null));
        if (firebaseUser && firebaseUser.emailVerified) {
          void updateDoc(doc(db, 'users', firebaseUser.uid), {
            preferredLanguage: lang,
            updatedAt: serverTimestamp(),
          }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`));
        }
      }
      const label = SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.nativeName || lang;
      showToast({ type: 'info', title: `Language updated to ${label}` });
    },
    [currentUser, firebaseUser, showToast]
  );

  const dismissAnnouncement = useCallback(() => setAnnouncementVisible(false), []);

  // --- Real Firebase Auth Actions ---
  const signInWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await syncUserDocsFromFirebase(cred.user);
      showToast({
        type: 'success',
        title: `Signed in as ${cred.user.displayName || cred.user.email}`,
        description: 'Connected to Firebase Auth & Cloud Firestore.',
      });
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      return { ok: false, error: msg };
    }
  }, [showToast, syncUserDocsFromFirebase]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        await syncUserDocsFromFirebase(cred.user);
        showToast({
          type: 'success',
          title: `Signed in as ${cred.user.email}`,
        });
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Sign-in failed.';
        return { ok: false, error: msg };
      }
    },
    [showToast, syncUserDocsFromFirebase]
  );

  const signUpWithEmail = useCallback(
    async (data: {
      fullName: string;
      email: string;
      password: string;
      phone: string;
      state: string;
      city: string;
      preferredLanguage: LanguageCode;
    }) => {
      try {
        const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
        await updateProfile(cred.user, { displayName: data.fullName.trim().slice(0, 100) });
        await sendEmailVerification(cred.user);
        await syncUserDocsFromFirebase(cred.user, data);
        setLanguageState(data.preferredLanguage);
        showToast({
          type: 'success',
          title: 'Account created in Firebase',
          description: 'Verification email sent. Please verify your email to unlock Firestore writes.',
        });
        return { ok: true, needsVerification: !cred.user.emailVerified };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Registration failed.';
        return { ok: false, error: msg };
      }
    },
    [showToast, syncUserDocsFromFirebase]
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
    showToast({ type: 'info', title: 'Verification email re-sent', description: `Check ${auth.currentUser.email}` });
  }, [showToast]);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    if (auth.currentUser.emailVerified) {
      await syncUserDocsFromFirebase(auth.currentUser);
      showToast({ type: 'success', title: 'Email verified! Cloud profile activated.' });
      return true;
    }
    showToast({ type: 'warning', title: 'Email not verified yet', description: 'Click the link in your inbox, then refresh.' });
    return false;
  }, [showToast, syncUserDocsFromFirebase]);

  const sendResetPasswordEmail = useCallback(async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Could not send reset email.' };
    }
  }, []);

  const loginDemoRole = useCallback(
    (role: Exclude<UserRole, 'guest'>, adminRole: AdminRole = 'Super Admin') => {
      const found = localUsers.find((u) => u.role === role);
      if (found) {
        const nextUser = role === 'admin' ? { ...found, adminRole } : found;
        setCurrentUser(nextUser);
        showToast({
          type: 'info',
          title: `UI Preview: ${nextUser.fullName}`,
          description: 'Sign in with Google or Email to persist data to Firebase Firestore.',
        });
      }
    },
    [localUsers, showToast]
  );

  const updateUserProfile = useCallback(
    async (updates: Partial<UserAccount>) => {
      if (!currentUser) return;
      const updated = { ...currentUser, ...updates };
      setCurrentUser(updated);
      setLocalUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));

      if (firebaseUser) {
        try {
          await updateDoc(doc(db, 'users', firebaseUser.uid, 'private', 'info'), {
            phone: (updated.phone || '').slice(0, 24),
            updatedAt: serverTimestamp(),
          });
          if (firebaseUser.emailVerified) {
            await updateDoc(doc(db, 'users', firebaseUser.uid), {
              fullName: updated.fullName.slice(0, 100),
              city: updated.city.slice(0, 80),
              state: updated.state.slice(0, 80),
              preferredLanguage: updated.preferredLanguage,
              avatarInitials: makeInitials(updated.fullName),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`);
        }
      }
      showToast({ type: 'success', title: 'Profile updated' });
    },
    [currentUser, firebaseUser, showToast]
  );

  const logout = useCallback(async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    setCurrentUser(null);
    showToast({ type: 'info', title: 'Signed out cleanly' });
    navigate('/');
  }, [navigate, showToast]);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  }, []);

  const createBooking: AppContextValue['createBooking'] = useCallback(
    ({ serviceId, date, timeSlot, location, notes, paymentMethod }) => {
      const service = services.find((s) => s.id === serviceId);
      if (!service) return { ok: false, error: 'Selected service was not found.' };
      const pro = professionals.find((p) => p.id === service.professionalId);
      if (!pro) return { ok: false, error: 'Assigned professional profile not found.' };

      const conflict = bookings.find(
        (b) =>
          b.professionalId === pro.id &&
          b.date === date &&
          b.timeSlot === timeSlot &&
          b.status !== 'Cancelled' &&
          b.status !== 'Rejected'
      );
      if (conflict) {
        return {
          ok: false,
          error: `${pro.fullName} already has an active booking on ${date} at ${timeSlot}. Please pick another slot.`,
        };
      }

      const baseAmount = service.price;
      const platformCommission = Math.round((baseAmount * commissionRatePercent) / 100);
      const gatewayFee = paymentMethod === 'PayLater' ? 0 : Math.max(5, Math.round(baseAmount * 0.015));
      const gstAmount = Math.round((platformCommission + gatewayFee) * 0.18);
      const totalAmount = baseAmount + gatewayFee + gstAmount;
      const professionalEarnings = baseAmount - platformCommission;
      const bookingId = safeId('BK-2026');

      const newBooking: Booking = {
        id: bookingId,
        serviceId: service.id,
        serviceTitle: service.title.slice(0, 160),
        professionalId: pro.id,
        professionalName: pro.fullName.slice(0, 100),
        customerId: firebaseUser?.uid || currentUser?.id || 'user-cust-1',
        customerName: (currentUser?.fullName || firebaseUser?.displayName || 'SEVA Customer').slice(0, 100),
        date: date.slice(0, 20),
        timeSlot: timeSlot.slice(0, 24),
        location: location.slice(0, 240),
        notes: notes.slice(0, 500),
        baseAmount,
        platformCommission,
        gatewayFee,
        gstAmount,
        totalAmount,
        professionalEarnings,
        paymentMethod,
        paymentState: paymentMethod === 'PayLater' ? 'Pending Gateway' : 'Authorized (Preview)',
        status: 'Pending',
        createdAt: new Date().toISOString().slice(0, 10),
        isDemoData: !firestoreProIds.has(pro.id),
      };

      if (firebaseUser && firebaseUser.emailVerified && firestoreProIds.has(pro.id)) {
        const docRef = doc(db, 'bookings', bookingId);
        void setDoc(docRef, {
          id: bookingId,
          serviceId: service.id,
          serviceTitle: newBooking.serviceTitle,
          professionalId: pro.id,
          professionalOwnerUid: pro.userId,
          professionalName: newBooking.professionalName,
          customerId: firebaseUser.uid,
          customerName: newBooking.customerName,
          date: newBooking.date,
          timeSlot: newBooking.timeSlot,
          location: newBooking.location,
          notes: newBooking.notes,
          baseAmount,
          platformCommission,
          gatewayFee,
          gstAmount,
          totalAmount,
          professionalEarnings,
          paymentMethod,
          paymentState: newBooking.paymentState,
          status: 'Pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `bookings/${bookingId}`));

        const notifId = safeId('notif');
        void setDoc(doc(db, 'notifications', notifId), {
          id: notifId,
          userId: firebaseUser.uid,
          type: 'Booking',
          title: `Booking Request Sent · ${bookingId}`.slice(0, 160),
          description: `Request for ${service.title} on ${date} at ${timeSlot} sent to ${pro.fullName}.`.slice(0, 500),
          read: false,
          targetPath: `/dashboard/bookings/${bookingId}`,
          createdAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `notifications/${notifId}`));
      } else {
        setLocalBookings((prev) => [newBooking, ...prev]);
        setLocalNotifications((prev) => [
          {
            id: safeId('notif'),
            type: 'Booking',
            title: `Booking Request Sent · ${bookingId}`,
            description: `Request for ${service.title} on ${date} at ${timeSlot} sent to ${pro.fullName}.`,
            timestamp: 'Just now',
            read: false,
            targetPath: `/dashboard/bookings/${bookingId}`,
          },
          ...prev,
        ]);
      }

      showToast({
        type: 'success',
        title: firebaseUser && firestoreProIds.has(pro.id) ? 'Booking saved to Firestore' : 'Booking confirmed (Demo Preview)',
        description: `Reference ${bookingId} · Transparent ${commissionRatePercent}% fee itemized.`,
      });
      return { ok: true, booking: newBooking };
    },
    [bookings, commissionRatePercent, currentUser, firebaseUser, firestoreProIds, professionals, services, showToast]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, nextStatus: BookingStatus) => {
      const target = bookings.find((b) => b.id === bookingId);
      const nextPaymentState = nextStatus === 'Cancelled' || nextStatus === 'Rejected' ? 'Refunded' : target?.paymentState || 'Authorized (Preview)';

      if (firebaseUser && firebaseUser.emailVerified && target && !target.isDemoData) {
        void updateDoc(doc(db, 'bookings', bookingId), {
          status: nextStatus,
          paymentState: nextPaymentState,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`));
      } else {
        setLocalBookings((prev) =>
          prev.map((b) => (b.id === bookingId ? { ...b, status: nextStatus, paymentState: nextPaymentState } : b))
        );
      }
      showToast({ type: 'info', title: `Booking ${bookingId} marked as ${nextStatus}` });
    },
    [bookings, firebaseUser, showToast]
  );

  const registerProfessional: AppContextValue['registerProfessional'] = useCallback(
    (input) => {
      const proId = safeId('pro');
      const uid = firebaseUser?.uid || currentUser?.id || safeId('user');
      const fullName = input.fullName.trim().slice(0, 100);
      const newPro: ProfessionalProfile = {
        id: proId,
        userId: uid,
        fullName,
        profession: input.profession.trim().slice(0, 100),
        categorySlug: input.categorySlug,
        avatarInitials: makeInitials(fullName),
        city: input.city.slice(0, 80),
        state: input.state.slice(0, 80),
        address: input.address.slice(0, 200),
        workingLocations: input.workingLocations.slice(0, 20),
        experienceYears: Math.max(0, Math.min(70, input.experienceYears)),
        skills: input.skills.slice(0, 20),
        bio: input.bio.trim().slice(0, 1000),
        startingPrice: Math.max(0, input.startingPrice),
        verificationStatus: 'Pending Verification',
        rating: null,
        reviewCount: 0,
        availabilityDays: input.availabilityDays.slice(0, 7),
        availabilitySlots: input.availabilitySlots.slice(0, 12),
        languages: ['English', 'Hindi'],
        documentsSubmitted: input.documentsSubmitted.slice(0, 10),
        payoutOnboardingStatus: 'Pending Gateway KYC',
        isDemoData: !(firebaseUser && firebaseUser.emailVerified),
      };

      if (firebaseUser && firebaseUser.emailVerified) {
        void setDoc(doc(db, 'professionals', proId), {
          id: newPro.id,
          userId: firebaseUser.uid,
          fullName: newPro.fullName,
          profession: newPro.profession,
          categorySlug: newPro.categorySlug,
          avatarInitials: newPro.avatarInitials,
          city: newPro.city,
          state: newPro.state,
          workingLocations: newPro.workingLocations,
          experienceYears: newPro.experienceYears,
          skills: newPro.skills,
          bio: newPro.bio.length >= 10 ? newPro.bio : `${newPro.bio} Verified local service.`,
          startingPrice: newPro.startingPrice,
          verificationStatus: 'Pending Verification',
          availabilityDays: newPro.availabilityDays,
          availabilitySlots: newPro.availabilitySlots,
          languages: newPro.languages,
          documentsSubmitted: newPro.documentsSubmitted,
          payoutOnboardingStatus: 'Pending Gateway KYC',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `professionals/${proId}`));
      } else {
        setLocalPros((prev) => [newPro, ...prev]);
      }

      showToast({
        type: 'success',
        title: firebaseUser?.emailVerified ? 'Application saved to Firestore' : 'Application submitted (Preview)',
        description: 'Status is Pending Verification until reviewed by an Admin.',
      });
      return newPro;
    },
    [currentUser, firebaseUser, showToast]
  );

  const addServiceListing: AppContextValue['addServiceListing'] = useCallback(
    (input) => {
      const srvId = safeId('srv');
      const created: ServiceListing = {
        ...input,
        id: srvId,
        isActive: true,
        isDemoData: !(firebaseUser && firebaseUser.emailVerified && firestoreProIds.has(input.professionalId)),
      };

      if (firebaseUser && firebaseUser.emailVerified && firestoreProIds.has(input.professionalId)) {
        void setDoc(doc(db, 'services', srvId), {
          id: srvId,
          professionalId: input.professionalId,
          ownerUid: firebaseUser.uid,
          categorySlug: input.categorySlug,
          title: input.title.slice(0, 140),
          description: input.description.slice(0, 1200),
          price: input.price,
          durationMinutes: input.durationMinutes,
          city: input.city.slice(0, 80),
          isActive: true,
          includes: input.includes.slice(0, 10),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `services/${srvId}`));
      } else {
        setLocalServices((prev) => [created, ...prev]);
      }
      showToast({ type: 'success', title: 'Service listing published' });
    },
    [firebaseUser, firestoreProIds, showToast]
  );

  const toggleProfessionalAvailability = useCallback(
    (proId: string, day: string) => {
      const target = professionals.find((p) => p.id === proId);
      if (!target) return;
      const nextDays = target.availabilityDays.includes(day)
        ? target.availabilityDays.filter((d) => d !== day)
        : [...target.availabilityDays, day].slice(0, 7);

      if (firebaseUser && firebaseUser.emailVerified && firestoreProIds.has(proId) && target.userId === firebaseUser.uid) {
        void updateDoc(doc(db, 'professionals', proId), {
          availabilityDays: nextDays,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `professionals/${proId}`));
      } else {
        setLocalPros((prev) => prev.map((p) => (p.id === proId ? { ...p, availabilityDays: nextDays } : p)));
      }
    },
    [firebaseUser, firestoreProIds, professionals]
  );

  const adminUpdateVerification = useCallback(
    (proId: string, status: VerificationStatus, note?: string) => {
      const target = professionals.find((p) => p.id === proId);
      const verifiedDate = status === 'Verified' ? new Date().toISOString().slice(0, 10) : undefined;

      if (firebaseUser && firebaseUser.emailVerified && firestoreProIds.has(proId) && currentUser?.role === 'admin') {
        void updateDoc(doc(db, 'professionals', proId), {
          verificationStatus: status,
          ...(verifiedDate ? { verifiedDate } : {}),
          payoutOnboardingStatus: status === 'Verified' ? 'Ready' : target?.payoutOnboardingStatus || 'Pending Gateway KYC',
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `professionals/${proId}`));

        const logId = safeId('AUD');
        void setDoc(doc(db, 'auditLogs', logId), {
          id: logId,
          actor: (currentUser.fullName || 'Admin').slice(0, 100),
          actorUid: firebaseUser.uid,
          actorRole: currentUser.adminRole || 'Verification Manager',
          action: `Set verification status to ${status}${note ? ` (${note})` : ''}`.slice(0, 300),
          target: (target?.fullName || proId).slice(0, 160),
          createdAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `auditLogs/${logId}`));
      } else {
        setLocalPros((prev) =>
          prev.map((p) =>
            p.id === proId
              ? {
                  ...p,
                  verificationStatus: status,
                  verifiedDate,
                  payoutOnboardingStatus: status === 'Verified' ? 'Ready' : p.payoutOnboardingStatus,
                }
              : p
          )
        );
      }

      setLocalAuditLogs((prev) => [
        {
          id: safeId('AUD'),
          actor: currentUser?.fullName || 'Admin Reviewer',
          actorRole: currentUser?.adminRole || 'Verification Manager',
          action: `Set verification status to ${status}${note ? ` (${note})` : ''}`,
          target: `${target?.fullName || proId}`,
          timestamp: new Date().toLocaleString('en-IN'),
        },
        ...prev,
      ]);
      showToast({ type: 'success', title: `${target?.fullName || 'Professional'} marked ${status}` });
    },
    [currentUser, firebaseUser, firestoreProIds, professionals, showToast]
  );

  const createCommunityRequest: AppContextValue['createCommunityRequest'] = useCallback(
    (input) => {
      const reqId = safeId('CH');
      const created: CommunityHelpRequest = {
        ...input,
        id: reqId,
        title: input.title.trim().slice(0, 160),
        description: input.description.trim().slice(0, 1500),
        postedBy: (currentUser?.fullName || firebaseUser?.displayName || 'Community Member').slice(0, 100),
        postedById: firebaseUser?.uid || currentUser?.id || 'user-guest',
        postedAt: new Date().toISOString().slice(0, 10),
        status: 'Open',
        volunteersCount: 0,
        isFree: true,
        reportedCount: 0,
        isDemoData: !(firebaseUser && firebaseUser.emailVerified),
      };

      if (firebaseUser && firebaseUser.emailVerified) {
        void setDoc(doc(db, 'communityRequests', reqId), {
          id: reqId,
          type: created.type,
          title: created.title,
          description: created.description.length >= 10 ? created.description : `${created.description} Community help.`,
          category: created.category.slice(0, 64),
          city: created.city.slice(0, 80),
          state: created.state.slice(0, 80),
          locality: created.locality.slice(0, 120),
          postedBy: created.postedBy,
          postedById: firebaseUser.uid,
          preferredDate: created.preferredDate.slice(0, 20),
          status: 'Open',
          volunteersCount: 0,
          isFree: true,
          reportedCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `communityRequests/${reqId}`));
      } else {
        setLocalCommunity((prev) => [created, ...prev]);
      }

      showToast({
        type: 'success',
        title: firebaseUser?.emailVerified ? 'Community post saved to Firestore (Free)' : 'Community post published (Preview)',
        description: '0% commission — visible to local neighbours.',
      });
      return created;
    },
    [currentUser, firebaseUser, showToast]
  );

  const volunteerForCommunityRequest = useCallback(
    (reqId: string) => {
      const target = communityRequests.find((r) => r.id === reqId);
      if (!target) return;
      const nextCount = target.volunteersCount + 1;
      const nextStatus = target.status === 'Open' ? 'Volunteer Assigned' : target.status;

      if (firebaseUser && firebaseUser.emailVerified && !target.isDemoData) {
        void updateDoc(doc(db, 'communityRequests', reqId), {
          volunteersCount: nextCount,
          status: nextStatus,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `communityRequests/${reqId}`));
      } else {
        setLocalCommunity((prev) =>
          prev.map((r) => (r.id === reqId ? { ...r, volunteersCount: nextCount, status: nextStatus } : r))
        );
      }
      showToast({ type: 'success', title: 'Thank you for volunteering!', description: 'Your offer to help has been shared.' });
    },
    [communityRequests, firebaseUser, showToast]
  );

  const reportCommunityRequest = useCallback(
    (reqId: string, reason: string) => {
      const target = communityRequests.find((r) => r.id === reqId);
      if (firebaseUser && firebaseUser.emailVerified && target && !target.isDemoData) {
        void updateDoc(doc(db, 'communityRequests', reqId), {
          reportedCount: target.reportedCount + 1,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `communityRequests/${reqId}`));

        const tktId = safeId('TKT');
        void setDoc(doc(db, 'supportTickets', tktId), {
          id: tktId,
          subject: `Abuse report on ${reqId}: ${reason}`.slice(0, 200),
          category: 'Abuse Report',
          raisedBy: (currentUser?.fullName || 'Member').slice(0, 100),
          raisedByUid: firebaseUser.uid,
          status: 'Open',
          priority: 'High',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `supportTickets/${tktId}`));
      } else {
        setLocalCommunity((prev) => prev.map((r) => (r.id === reqId ? { ...r, reportedCount: r.reportedCount + 1 } : r)));
        setLocalTickets((prev) => [
          {
            id: safeId('TKT'),
            subject: `Abuse report on ${reqId}: ${reason}`,
            category: 'Abuse Report',
            raisedBy: currentUser?.fullName || 'Anonymous Reporter',
            status: 'Open',
            priority: 'High',
            createdAt: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]);
      }
      showToast({ type: 'warning', title: 'Report submitted to Trust & Safety team' });
    },
    [communityRequests, currentUser, firebaseUser, showToast]
  );

  const toggleSaveProfessional = useCallback(
    (proId: string) => {
      if (!currentUser) {
        showToast({ type: 'info', title: 'Sign in to save professionals' });
        return;
      }
      const exists = currentUser.savedProfessionalIds.includes(proId);
      const nextSaved = (exists
        ? currentUser.savedProfessionalIds.filter((id) => id !== proId)
        : [...currentUser.savedProfessionalIds, proId]
      ).slice(0, 50);

      setCurrentUser({ ...currentUser, savedProfessionalIds: nextSaved });
      if (firebaseUser && firebaseUser.emailVerified) {
        void updateDoc(doc(db, 'users', firebaseUser.uid), {
          savedProfessionalIds: nextSaved,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`));
      }
      showToast({ type: 'success', title: exists ? 'Removed from Saved Professionals' : 'Saved to your list' });
    },
    [currentUser, firebaseUser, showToast]
  );

  const sendMessage = useCallback(
    (threadId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      setMessages((prev) =>
        prev.map((th) => {
          if (th.id !== threadId) return th;
          return {
            ...th,
            lastMessage: clean,
            lastTimestamp: 'Just now',
            messages: [
              ...th.messages,
              {
                id: `m-${Date.now()}`,
                senderId: currentUser?.id || 'user-cust-1',
                senderName: currentUser?.fullName || 'You',
                text: clean,
                timestamp: 'Just now',
                read: true,
              },
            ],
          };
        })
      );
    },
    [currentUser]
  );

  const startConversationWithPro = useCallback(
    (proId: string) => {
      const existing = messages.find((m) => m.participantId === proId);
      if (existing) return existing.id;
      const pro = professionals.find((p) => p.id === proId);
      const newThread: MessageThread = {
        id: `msg-${Date.now()}`,
        participantId: proId,
        participantName: pro?.fullName || 'SEVA Professional',
        participantRole: 'Professional',
        lastMessage: 'Conversation started',
        lastTimestamp: 'Just now',
        unreadCount: 0,
        messages: [],
      };
      setMessages((prev) => [newThread, ...prev]);
      return newThread.id;
    },
    [messages, professionals]
  );

  const blockParticipant = useCallback(
    (participantId: string) => {
      if (!currentUser) return;
      const nextBlocked = [...new Set([...currentUser.blockedUserIds, participantId])].slice(0, 50);
      setCurrentUser({ ...currentUser, blockedUserIds: nextBlocked });
      if (firebaseUser && firebaseUser.emailVerified) {
        void updateDoc(doc(db, 'users', firebaseUser.uid), {
          blockedUserIds: nextBlocked,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `users/${firebaseUser.uid}`));
      }
      showToast({ type: 'warning', title: 'User blocked', description: 'They can no longer message you.' });
    },
    [currentUser, firebaseUser, showToast]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      if (cloudNotifications.some((n) => n.id === id) && firebaseUser && firebaseUser.emailVerified) {
        void updateDoc(doc(db, 'notifications', id), { read: true }).catch((err) =>
          handleFirestoreError(err, OperationType.UPDATE, `notifications/${id}`)
        );
      } else {
        setLocalNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      }
    },
    [cloudNotifications, firebaseUser]
  );

  const markAllNotificationsRead = useCallback(() => {
    setLocalNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (firebaseUser && firebaseUser.emailVerified) {
      cloudNotifications
        .filter((n) => !n.read)
        .forEach((n) => {
          void updateDoc(doc(db, 'notifications', n.id), { read: true }).catch((err) =>
            handleFirestoreError(err, OperationType.UPDATE, `notifications/${n.id}`)
          );
        });
    }
    showToast({ type: 'info', title: 'All notifications marked as read' });
  }, [cloudNotifications, firebaseUser, showToast]);

  const resolveSupportTicket = useCallback(
    (id: string) => {
      if (cloudTickets.some((t) => t.id === id) && firebaseUser && firebaseUser.emailVerified) {
        void updateDoc(doc(db, 'supportTickets', id), {
          status: 'Resolved',
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `supportTickets/${id}`));
      } else {
        setLocalTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'Resolved' } : t)));
      }
      showToast({ type: 'success', title: `Ticket ${id} resolved` });
    },
    [cloudTickets, firebaseUser, showToast]
  );

  const submitReview: AppContextValue['submitReview'] = useCallback(
    ({ professionalId, serviceTitle, rating, comment, consented }) => {
      const pro = professionals.find((p) => p.id === professionalId);
      const revId = safeId('rev');
      const item: ReviewItem = {
        id: revId,
        professionalId,
        professionalName: (pro?.fullName || 'Professional').slice(0, 100),
        customerName: (currentUser?.fullName || 'Verified Customer').slice(0, 100),
        city: (currentUser?.city || 'India').slice(0, 80),
        serviceTitle: serviceTitle.slice(0, 140),
        rating: Math.max(1, Math.min(5, rating)),
        comment: comment.trim().slice(0, 800),
        createdAt: new Date().toISOString().slice(0, 10),
        consentedForDisplay: consented,
        isDemoData: !(firebaseUser && firebaseUser.emailVerified && firestoreProIds.has(professionalId)),
      };

      if (firebaseUser && firebaseUser.emailVerified && firestoreProIds.has(professionalId)) {
        void setDoc(doc(db, 'reviews', revId), {
          id: revId,
          professionalId,
          professionalName: item.professionalName,
          customerId: firebaseUser.uid,
          customerName: item.customerName,
          city: item.city,
          serviceTitle: item.serviceTitle,
          rating: item.rating,
          comment: item.comment,
          consentedForDisplay: consented,
          createdAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `reviews/${revId}`));
      } else {
        setLocalReviews((prev) => [item, ...prev]);
      }

      showToast({ type: 'success', title: 'Review submitted', description: 'Thank you for sharing honest feedback.' });
    },
    [currentUser, firebaseUser, firestoreProIds, professionals, showToast]
  );

  const setCommissionRatePercent = useCallback(
    (rate: number) => {
      const clamped = Math.max(0, Math.min(10, rate));
      setCommissionRatePercentState(clamped);
      setLocalAuditLogs((prev) => [
        {
          id: safeId('AUD'),
          actor: currentUser?.fullName || 'Finance Admin',
          actorRole: currentUser?.adminRole || 'Finance Manager',
          action: `Updated platform commission rate to ${clamped.toFixed(1)}%`,
          target: 'Commission Settings',
          timestamp: new Date().toLocaleString('en-IN'),
        },
        ...prev,
      ]);
      showToast({ type: 'success', title: `Platform commission set to ${clamped.toFixed(1)}%` });
    },
    [currentUser, showToast]
  );

  const exportCsv = useCallback((filename: string, headers: string[], rows: (string | number)[][]) => {
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const t = useMemo(() => getT(language), [language]);
  const needsEmailVerification = Boolean(firebaseUser && !firebaseUser.emailVerified);

  const value: AppContextValue = {
    route,
    navigate,
    theme,
    toggleTheme,
    language,
    setLanguage,
    t,
    announcementVisible,
    dismissAnnouncement,
    authReady,
    firebaseUser,
    needsEmailVerification,
    currentUser,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    refreshVerificationStatus,
    sendResetPasswordEmail,
    loginDemoRole,
    updateUserProfile,
    logout,
    categories,
    professionals,
    firestoreProIds,
    services,
    bookings,
    communityRequests,
    messages,
    notifications,
    reviews,
    users,
    supportTickets,
    auditLogs,
    commissionRatePercent,
    setCommissionRatePercent,
    recentSearches,
    addRecentSearch,
    createBooking,
    updateBookingStatus,
    registerProfessional,
    addServiceListing,
    toggleProfessionalAvailability,
    adminUpdateVerification,
    createCommunityRequest,
    volunteerForCommunityRequest,
    reportCommunityRequest,
    toggleSaveProfessional,
    sendMessage,
    startConversationWithPro,
    blockParticipant,
    markNotificationRead,
    markAllNotificationsRead,
    resolveSupportTicket,
    submitReview,
    exportCsv,
    toasts,
    showToast,
    dismissToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
