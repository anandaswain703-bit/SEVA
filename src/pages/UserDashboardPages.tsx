import React, { useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  CalendarCheck,
  CreditCard,
  HandHeart,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  Star,
  User,
} from 'lucide-react';
import { BookingCard, NotificationPanel, ProfessionalCard } from '../components/cards/ServiceCards';
import { DashboardLayout, SidebarNavItem } from '../components/layout/DashboardLayout';
import { DemoNoticeBar, EmptyState, FormField, StatusText } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES, formatINR, formatLocalizedDate } from '../i18n/translations';
import { LanguageCode } from '../types';

export function useUserSidebarNav(): SidebarNavItem[] {
  const { t, notifications, messages } = useApp();
  const unreadNotif = notifications.filter((n) => !n.read).length;
  const unreadMsg = messages.reduce((acc, m) => acc + m.unreadCount, 0);

  return [
    { label: t.sidebarOverview, path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: t.sidebarFindServices, path: '/services', icon: <Search className="w-4 h-4" /> },
    { label: t.sidebarMyBookings, path: '/dashboard/bookings', icon: <CalendarCheck className="w-4 h-4" /> },
    { label: t.sidebarCommunityHelp, path: '/community', icon: <HandHeart className="w-4 h-4" /> },
    { label: t.sidebarMessages, path: '/messages', icon: <MessageSquare className="w-4 h-4" />, badgeCount: unreadMsg },
    { label: t.sidebarNotifications, path: '/notifications', icon: <Bell className="w-4 h-4" />, badgeCount: unreadNotif },
    { label: t.sidebarSavedPros, path: '/dashboard/saved', icon: <Bookmark className="w-4 h-4" /> },
    { label: t.sidebarPayments, path: '/dashboard/payments', icon: <CreditCard className="w-4 h-4" /> },
    { label: t.sidebarReviews, path: '/dashboard/reviews', icon: <Star className="w-4 h-4" /> },
    { label: t.sidebarProfile, path: '/dashboard/profile', icon: <User className="w-4 h-4" /> },
    { label: t.sidebarSettings, path: '/dashboard/settings', icon: <Settings className="w-4 h-4" /> },
  ];
}

export const UserDashboardOverview: React.FC = () => {
  const { currentUser, bookings, communityRequests, navigate, loginDemoRole } = useApp();
  const nav = useUserSidebarNav();

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <EmptyState
          title="Sign in to view your User Dashboard"
          description="You can sign in with your account or launch the Customer Demo Preview."
          actionLabel="Launch Customer Demo"
          onAction={() => loginDemoRole('customer')}
        />
      </div>
    );
  }

  const upcoming = bookings.filter((b) => ['Pending', 'Accepted', 'Confirmed', 'In Progress'].includes(b.status));
  const completed = bookings.filter((b) => b.status === 'Completed');
  const myCommunity = communityRequests.filter((c) => c.postedById === currentUser.id || c.status === 'Open');

  return (
    <DashboardLayout
      title={`Welcome, ${currentUser.fullName}`}
      subtitle="Manage your service bookings, community posts, messages, and saved professionals."
      breadcrumb={['SEVA', 'User Dashboard', 'Overview']}
      navItems={nav}
      headerActions={
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs sm:text-sm font-semibold hover:bg-[#1746A2] whitespace-nowrap"
        >
          Book a Service
        </button>
      }
    >
      <DemoNoticeBar compact />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Bookings', val: bookings.length },
          { label: 'Upcoming Bookings', val: upcoming.length },
          { label: 'Completed Bookings', val: completed.length },
          { label: 'Community Requests', val: myCommunity.length },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5">
            <p className="text-xs text-[#64748B] dark:text-slate-400">{stat.label}</p>
            <p className="font-mono text-2xl font-bold text-[#142B4A] dark:text-white tabular-nums mt-1">{stat.val}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#142B4A] dark:text-white">Recent Bookings</h2>
          <button type="button" onClick={() => navigate('/dashboard/bookings')} className="text-xs font-semibold text-[#2563EB] hover:underline">
            View all
          </button>
        </div>
        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            description="When you book a verified local professional, your schedule and invoice details appear here."
            actionLabel="Explore Services"
            onAction={() => navigate('/services')}
          />
        ) : (
          <div className="space-y-3">
            {bookings.slice(0, 3).map((b) => (
              <BookingCard key={b.id} booking={b} onOpen={() => navigate(`/dashboard/bookings/${b.id}`)} />
            ))}
          </div>
        )}
      </div>

      <NotificationPanel maxItems={3} />
    </DashboardLayout>
  );
};

export const MyBookingsPage: React.FC = () => {
  const { bookings, navigate } = useApp();
  const nav = useUserSidebarNav();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('all');

  const filtered = bookings.filter((b) => {
    if (filter === 'active') return ['Pending', 'Accepted', 'Confirmed', 'In Progress'].includes(b.status);
    if (filter === 'completed') return b.status === 'Completed';
    if (filter === 'cancelled') return ['Cancelled', 'Rejected', 'Disputed'].includes(b.status);
    return true;
  });

  return (
    <DashboardLayout
      title="My Bookings"
      subtitle="Track appointments, payment breakdowns, and booking statuses."
      breadcrumb={['SEVA', 'Dashboard', 'My Bookings']}
      navItems={nav}
    >
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 w-fit">
        {(['all', 'active', 'completed', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
              filter === tab ? 'bg-[#2563EB] text-white' : 'text-[#64748B] dark:text-slate-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No bookings in this view"
          description="Try switching filter tabs or book a new local service."
          actionLabel="Explore Services"
          onAction={() => navigate('/services')}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <BookingCard key={b.id} booking={b} onOpen={() => navigate(`/dashboard/bookings/${b.id}`)} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const BookingDetailsPage: React.FC<{ bookingId: string }> = ({ bookingId }) => {
  const { bookings, updateBookingStatus, navigate, language } = useApp();
  const nav = useUserSidebarNav();
  const booking = bookings.find((b) => b.id === bookingId);

  if (!booking) {
    return (
      <DashboardLayout title="Booking Details" breadcrumb={['SEVA', 'Bookings', 'Not Found']} navItems={nav}>
        <EmptyState
          title="Booking not found"
          description="We could not locate this booking reference."
          actionLabel="Back to My Bookings"
          onAction={() => navigate('/dashboard/bookings')}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Booking ${booking.id}`}
      subtitle={booking.serviceTitle}
      breadcrumb={['SEVA', 'Bookings', booking.id]}
      navItems={nav}
    >
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5EAF1] dark:border-slate-800">
          <div className="space-y-1">
            <StatusText status={booking.status} />
            <p className="text-sm text-[#64748B] dark:text-slate-400">
              Scheduled for {formatLocalizedDate(booking.date, language)} at {booking.timeSlot}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Pending', 'Confirmed'].includes(booking.status) && (
              <button
                type="button"
                onClick={() => updateBookingStatus(booking.id, 'Cancelled')}
                className="px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-xs font-medium text-[#DC2626]"
              >
                Cancel Booking
              </button>
            )}
            {booking.status === 'Completed' && (
              <button
                type="button"
                onClick={() => navigate('/dashboard/reviews')}
                className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-medium"
              >
                Write Review
              </button>
            )}
            <button
              type="button"
              onClick={() => updateBookingStatus(booking.id, 'Disputed')}
              className="px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#64748B]"
            >
              Report Dispute
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-2">
            <h3 className="font-display font-semibold text-[#142B4A] dark:text-white">Service & Professional</h3>
            <p className="text-[#64748B] dark:text-slate-300">Professional: <strong className="text-[#182230] dark:text-white">{booking.professionalName}</strong></p>
            <p className="text-[#64748B] dark:text-slate-300">Location: {booking.location}</p>
            {booking.notes && <p className="text-[#64748B] dark:text-slate-300">Notes: {booking.notes}</p>}
          </div>

          <div className="space-y-2 rounded-xl bg-[#F7F9FC] dark:bg-slate-900 p-4 border border-[#E5EAF1] dark:border-slate-800 text-xs">
            <h3 className="font-display font-semibold text-sm text-[#142B4A] dark:text-white">Payment Summary</h3>
            <div className="flex justify-between"><span>Base Service Charge</span><span className="font-mono tabular-nums">{formatINR(booking.baseAmount, language)}</span></div>
            <div className="flex justify-between"><span>SEVA Platform Commission (2%)</span><span className="font-mono tabular-nums">{formatINR(booking.platformCommission, language)}</span></div>
            <div className="flex justify-between"><span>Gateway Fee</span><span className="font-mono tabular-nums">{formatINR(booking.gatewayFee, language)}</span></div>
            <div className="flex justify-between"><span>GST</span><span className="font-mono tabular-nums">{formatINR(booking.gstAmount, language)}</span></div>
            <div className="flex justify-between pt-2 border-t border-[#E5EAF1] dark:border-slate-800 font-semibold text-sm text-[#142B4A] dark:text-white">
              <span>Total ({booking.paymentMethod})</span>
              <span className="font-mono tabular-nums">{formatINR(booking.totalAmount, language)}</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const UserProfilePage: React.FC<{ editMode?: boolean }> = ({ editMode = false }) => {
  const { currentUser, updateUserProfile, navigate, setLanguage } = useApp();
  const nav = useUserSidebarNav();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [state, setState] = useState(currentUser?.state || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [prefLang, setPrefLang] = useState<LanguageCode>(currentUser?.preferredLanguage || 'en');

  if (!currentUser) return <UserDashboardOverview />;

  return (
    <DashboardLayout
      title={editMode ? 'Edit Profile' : 'My Profile'}
      breadcrumb={['SEVA', 'Dashboard', editMode ? 'Edit Profile' : 'Profile']}
      navItems={nav}
      headerActions={
        !editMode && (
          <button
            type="button"
            onClick={() => navigate('/dashboard/profile/edit')}
            className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs sm:text-sm font-semibold"
          >
            Edit Profile
          </button>
        )
      }
    >
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-5">
        {editMode ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUserProfile({ fullName, city, state, phone, preferredLanguage: prefLang });
              setLanguage(prefLang);
              navigate('/dashboard/profile');
            }}
            className="space-y-4 max-w-xl"
          >
            <FormField label="Full Name" htmlFor="prof-name" required>
              <input id="prof-name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
            </FormField>
            <FormField label="Phone" htmlFor="prof-phone" required>
              <input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="State" htmlFor="prof-state">
                <input id="prof-state" value={state} onChange={(e) => setState(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
              </FormField>
              <FormField label="City" htmlFor="prof-city">
                <input id="prof-city" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
              </FormField>
            </div>
            <FormField label="Preferred Language" htmlFor="prof-lang">
              <select id="prof-lang" value={prefLang} onChange={(e) => setPrefLang(e.target.value as LanguageCode)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm">
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.nativeName} ({l.name})</option>
                ))}
              </select>
            </FormField>
            <div className="flex gap-2">
              <button type="button" onClick={() => navigate('/dashboard/profile')} className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold">Save Changes</button>
            </div>
          </form>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div><dt className="text-xs text-[#64748B]">Full Name</dt><dd className="font-medium mt-0.5">{currentUser.fullName}</dd></div>
            <div><dt className="text-xs text-[#64748B]">Email</dt><dd className="font-medium mt-0.5">{currentUser.email}</dd></div>
            <div><dt className="text-xs text-[#64748B]">Phone</dt><dd className="font-medium mt-0.5">{currentUser.phone}</dd></div>
            <div><dt className="text-xs text-[#64748B]">Location</dt><dd className="font-medium mt-0.5">{currentUser.city}, {currentUser.state}</dd></div>
            <div><dt className="text-xs text-[#64748B]">Verification</dt><dd className="font-medium mt-0.5 text-[#16A36A]">Email & Phone Verified (Preview)</dd></div>
            <div><dt className="text-xs text-[#64748B]">Preferred Language</dt><dd className="font-medium mt-0.5">{SUPPORTED_LANGUAGES.find((l) => l.code === currentUser.preferredLanguage)?.nativeName}</dd></div>
          </dl>
        )}
      </div>
    </DashboardLayout>
  );
};

export const PaymentHistoryPage: React.FC = () => {
  const { bookings, language } = useApp();
  const nav = useUserSidebarNav();

  return (
    <DashboardLayout
      title="Payment History"
      subtitle="Itemized booking charges, gateway status, and refund records (Gateway Preview)."
      breadcrumb={['SEVA', 'Dashboard', 'Payment History']}
      navItems={nav}
    >
      {bookings.length === 0 ? (
        <EmptyState title="No payments yet" description="Payment breakdowns for your paid service bookings will appear here." />
      ) : (
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5EAF1] dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
              <tr>
                <th className="py-3.5 px-4 font-medium">Reference</th>
                <th className="py-3.5 px-4 font-medium">Service</th>
                <th className="py-3.5 px-4 font-medium">Method</th>
                <th className="py-3.5 px-4 font-medium">Gateway State</th>
                <th className="py-3.5 px-4 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#F7F9FC] dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-mono text-xs tabular-nums">{b.id}</td>
                  <td className="py-3 px-4">{b.serviceTitle}</td>
                  <td className="py-3 px-4 text-xs text-[#64748B]">{b.paymentMethod}</td>
                  <td className="py-3 px-4"><StatusText status={b.paymentState} /></td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">{formatINR(b.totalAmount, language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

export const SavedProfessionalsPage: React.FC<{ onBookPro: (proId: string) => void }> = ({ onBookPro }) => {
  const { currentUser, professionals, navigate } = useApp();
  const nav = useUserSidebarNav();
  const saved = professionals.filter((p) => currentUser?.savedProfessionalIds.includes(p.id));

  return (
    <DashboardLayout title="Saved Professionals" breadcrumb={['SEVA', 'Dashboard', 'Saved']} navItems={nav}>
      {saved.length === 0 ? (
        <EmptyState
          title="No saved professionals yet"
          description="Tap the heart icon on any professional card to bookmark them for quick rebooking."
          actionLabel="Explore Professionals"
          onAction={() => navigate('/services')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {saved.map((pro) => (
            <ProfessionalCard
              key={pro.id}
              professional={pro}
              onViewProfile={() => navigate(`/professionals/${pro.id}`)}
              onBookNow={() => onBookPro(pro.id)}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export const UserReviewsPage: React.FC = () => {
  const { reviews, professionals, submitReview } = useApp();
  const nav = useUserSidebarNav();
  const [proId, setProId] = useState(professionals[0]?.id || '');
  const [serviceTitle, setServiceTitle] = useState('Home Service Visit');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [consented, setConsented] = useState(true);

  useEffect(() => {
    if (!proId && professionals.length > 0) {
      setProId(professionals[0].id);
    }
  }, [proId, professionals]);

  return (
    <DashboardLayout title="Reviews" subtitle="Share genuine, consented feedback after completed services." breadcrumb={['SEVA', 'Dashboard', 'Reviews']} navItems={nav}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!proId || !comment.trim()) return;
            submitReview({ professionalId: proId, serviceTitle, rating, comment: comment.trim(), consented });
            setComment('');
          }}
          className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-4 h-fit"
        >
          <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">Submit a Review</h2>
          <FormField label="Professional" htmlFor="rev-pro">
            <select
              id="rev-pro"
              value={proId}
              onChange={(e) => setProId(e.target.value)}
              disabled={professionals.length === 0}
              className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm disabled:opacity-60"
            >
              {professionals.length === 0 ? (
                <option value="">No professionals available yet</option>
              ) : (
                professionals.map((p) => <option key={p.id} value={p.id}>{p.fullName} — {p.profession}</option>)
              )}
            </select>
          </FormField>
          <FormField label="Service" htmlFor="rev-srv">
            <input id="rev-srv" value={serviceTitle} onChange={(e) => setServiceTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
          <FormField label="Rating" htmlFor="rev-rate">
            <select id="rev-rate" value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
            </select>
          </FormField>
          <FormField label="Your Experience" htmlFor="rev-txt" required>
            <textarea id="rev-txt" rows={3} required value={comment} onChange={(e) => setComment(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
          <label className="flex items-start gap-2 text-xs text-[#64748B]">
            <input type="checkbox" checked={consented} onChange={(e) => setConsented(e.target.checked)} className="mt-0.5" />
            <span>I consent to displaying this review publicly on SEVA.</span>
          </label>
          <button
            type="submit"
            disabled={!proId}
            className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold disabled:opacity-50"
          >
            Post Review
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {reviews.length === 0 ? (
            <EmptyState
              title="No reviews yet"
              description="Customer reviews with public display consent will appear here once professionals are booked."
            />
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-1.5">
                <div className="flex justify-between text-xs text-[#64748B]">
                  <span className="font-semibold text-[#142B4A] dark:text-white">{r.professionalName} · {r.serviceTitle}</span>
                  <span className="font-mono text-[#F59E0B]">{r.rating}.0 / 5</span>
                </div>
                <p className="text-sm text-[#182230] dark:text-slate-200">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const UserSettingsPage: React.FC = () => {
  const { theme, toggleTheme, language, setLanguage, showToast } = useApp();
  const nav = useUserSidebarNav();

  return (
    <DashboardLayout title="Account Settings" breadcrumb={['SEVA', 'Dashboard', 'Settings']} navItems={nav}>
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-sm text-[#142B4A] dark:text-white">Appearance Theme</p>
            <p className="text-xs text-[#64748B]">Currently using {theme} mode</p>
          </div>
          <button type="button" onClick={toggleTheme} className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium">
            Switch to {theme === 'light' ? 'Dark' : 'Light'}
          </button>
        </div>

        <FormField label="Account Language" htmlFor="set-lang">
          <select id="set-lang" value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm">
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.nativeName} ({l.name})</option>
            ))}
          </select>
        </FormField>

        <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between">
          <div>
            <p className="font-medium text-sm text-[#142B4A] dark:text-white">Privacy & Safety Controls</p>
            <p className="text-xs text-[#64748B]">Phone numbers are masked until booking confirmation.</p>
          </div>
          <button type="button" onClick={() => showToast({ type: 'success', title: 'Privacy preferences saved' })} className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
            Save Preferences
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};
