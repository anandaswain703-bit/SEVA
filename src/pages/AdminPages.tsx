import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CalendarCheck,
  CreditCard,
  Download,
  HeadphonesIcon,
  LayoutDashboard,
  Percent,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DashboardLayout, SidebarNavItem } from '../components/layout/DashboardLayout';
import { DemoNoticeBar, EmptyState, FormField, Pagination, StatusText } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES, formatINR } from '../i18n/translations';
import { SystemErrorPage } from './SystemStatusPages';

export function useAdminSidebarNav(): SidebarNavItem[] {
  const { professionals, supportTickets } = useApp();
  const pendingVerif = professionals.filter((p) => p.verificationStatus === 'Pending Verification' || p.verificationStatus === 'Under Review').length;
  const openTickets = supportTickets.filter((t) => t.status !== 'Resolved').length;

  return [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Users', path: '/admin/users', icon: <Users className="w-4 h-4" /> },
    { label: 'Professionals', path: '/admin/professionals', icon: <Briefcase className="w-4 h-4" /> },
    { label: 'Verifications', path: '/admin/verification', icon: <ShieldCheck className="w-4 h-4" />, badgeCount: pendingVerif },
    { label: 'Bookings', path: '/admin/bookings', icon: <CalendarCheck className="w-4 h-4" /> },
    { label: 'Payments & Refunds', path: '/admin/payments', icon: <CreditCard className="w-4 h-4" /> },
    { label: 'Commission', path: '/admin/commission', icon: <Percent className="w-4 h-4" /> },
    { label: 'Reports & Logs', path: '/admin/reports', icon: <BarChart3 className="w-4 h-4" /> },
    { label: 'Support & Disputes', path: '/admin/support', icon: <HeadphonesIcon className="w-4 h-4" />, badgeCount: openTickets },
    { label: 'Platform Settings', path: '/admin/settings', icon: <Settings className="w-4 h-4" /> },
  ];
}

const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useApp();
  if (!currentUser || currentUser.role !== 'admin') {
    return <SystemErrorPage code="403" />;
  }
  return <>{children}</>;
};

export const AdminDashboardPage: React.FC = () => {
  const { users, professionals, bookings, communityRequests, language, exportCsv, navigate } = useApp();
  const nav = useAdminSidebarNav();

  const pendingVerifications = professionals.filter((p) => p.verificationStatus !== 'Verified').length;
  const completedBookings = bookings.filter((b) => b.status === 'Completed').length;
  const cancelledBookings = bookings.filter((b) => b.status === 'Cancelled').length;
  const paidVolume = bookings.reduce((s, b) => s + b.baseAmount, 0);
  const commissionTotal = bookings.reduce((s, b) => s + b.platformCommission, 0);
  const refundsTotal = bookings.filter((b) => b.paymentState === 'Refunded').reduce((s, b) => s + b.totalAmount, 0);

  return (
    <AdminGuard>
      <DashboardLayout
        title="Admin Control Center"
        subtitle="Platform-wide governance, verification queue, commission ledger, and moderation."
        breadcrumb={['SEVA', 'Admin', 'Dashboard']}
        navItems={nav}
        headerActions={
          <button
            type="button"
            onClick={() =>
              exportCsv(
                'seva-admin-bookings.csv',
                ['Booking ID', 'Service', 'Professional', 'Status', 'Base Amount', 'Commission'],
                bookings.map((b) => [b.id, b.serviceTitle, b.professionalName, b.status, b.baseAmount, b.platformCommission])
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        }
      >
        <DemoNoticeBar compact />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Users', val: users.length },
            { label: 'Active Pros', val: professionals.filter((p) => p.verificationStatus === 'Verified').length },
            { label: 'Pending Verifications', val: pendingVerifications },
            { label: 'Total Bookings', val: bookings.length },
            { label: 'Completed Bookings', val: completedBookings },
            { label: 'Cancelled Bookings', val: cancelledBookings },
            { label: 'Paid Booking Volume', val: formatINR(paidVolume, language) },
            { label: 'Platform Commission', val: formatINR(commissionTotal, language) },
            { label: 'Refunds Issued', val: formatINR(refundsTotal, language) },
            { label: 'Community Requests', val: communityRequests.length },
          ].map((k) => (
            <div key={k.label} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-4">
              <p className="text-xs text-[#64748B] dark:text-slate-400">{k.label}</p>
              <p className="font-mono text-xl font-bold text-[#142B4A] dark:text-white tabular-nums mt-1">{k.val}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">Pending Verification Queue</h2>
              <button type="button" onClick={() => navigate('/admin/verification')} className="text-xs font-medium text-[#2563EB] hover:underline">
                Review all
              </button>
            </div>
            {professionals.filter((p) => p.verificationStatus !== 'Verified').length === 0 ? (
              <p className="text-xs text-[#64748B] py-3 border-t border-[#E5EAF1] dark:border-slate-800">
                No pending professional verification requests right now.
              </p>
            ) : (
              professionals.filter((p) => p.verificationStatus !== 'Verified').map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-t border-[#E5EAF1] dark:border-slate-800 text-sm">
                  <div>
                    <p className="font-medium text-[#142B4A] dark:text-white">{p.fullName}</p>
                    <p className="text-xs text-[#64748B]">{p.profession} · {p.city}</p>
                  </div>
                  <StatusText status={p.verificationStatus} />
                </div>
              ))
            )}
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">RBAC Roles Enforced</h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              In production, every API route checks role permissions server-side: Super Admin, Admin, Verification Manager, Support Manager, Finance Manager, and Moderator.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs pt-2">
              {['Super Admin', 'Admin', 'Verification Manager', 'Support Manager', 'Finance Manager', 'Moderator'].map((r) => (
                <div key={r} className="px-3 py-2 rounded-lg bg-[#F7F9FC] dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 font-medium text-[#142B4A] dark:text-slate-200">
                  {r}
                </div>
              ))}
            </div>
          </div>
        </div>
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminUsersPage: React.FC = () => {
  const { users, exportCsv } = useApp();
  const nav = useAdminSidebarNav();
  const [search, setSearch] = useState('');

  const filtered = users.filter((u) => `${u.fullName} ${u.email} ${u.city}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminGuard>
      <DashboardLayout
        title="User Management"
        breadcrumb={['SEVA', 'Admin', 'Users']}
        navItems={nav}
        headerActions={
          <button
            type="button"
            onClick={() => exportCsv('seva-users.csv', ['ID', 'Name', 'Email', 'City', 'Role'], filtered.map((u) => [u.id, u.fullName, u.email, u.city, u.role]))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium"
          >
            <Download className="w-4 h-4" /> CSV
          </button>
        }
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by name, email, or city..."
          className="px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm w-full sm:w-80"
        />
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5EAF1] dark:border-slate-800 text-xs text-[#64748B]">
              <tr>
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Email</th>
                <th className="py-3 px-4 font-medium">City</th>
                <th className="py-3 px-4 font-medium">Role</th>
                <th className="py-3 px-4 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-medium">{u.fullName}</td>
                  <td className="py-3 px-4 text-[#64748B]">{u.email}</td>
                  <td className="py-3 px-4">{u.city}</td>
                  <td className="py-3 px-4 capitalize">{u.role}</td>
                  <td className="py-3 px-4 font-mono text-xs">{u.joinedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminProfessionalsPage: React.FC<{ verificationQueueOnly?: boolean }> = ({ verificationQueueOnly = false }) => {
  const { professionals, adminUpdateVerification, language, currentUser } = useApp();
  const nav = useAdminSidebarNav();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const canVerify = ['Super Admin', 'Admin', 'Verification Manager'].includes(currentUser?.adminRole || 'Super Admin');

  const list = useMemo(() => {
    return professionals.filter((p) => {
      if (verificationQueueOnly && p.verificationStatus === 'Verified') return false;
      if (search.trim() && !`${p.fullName} ${p.profession} ${p.city}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [professionals, verificationQueueOnly, search]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  const paged = list.slice((page - 1) * pageSize, page * pageSize);

  return (
    <AdminGuard>
      <DashboardLayout
        title={verificationQueueOnly ? 'Verification Requests' : 'Professional Management'}
        subtitle="Approve or reject professional KYC & trade credentials with audit logging."
        breadcrumb={['SEVA', 'Admin', verificationQueueOnly ? 'Verifications' : 'Professionals']}
        navItems={nav}
      >
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search professionals..."
          className="px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm w-full sm:w-80"
        />

        {paged.length === 0 ? (
          <EmptyState title="No professionals in this queue" description="All verification requests have been processed." />
        ) : (
          <div className="space-y-3">
            {paged.map((p) => (
              <div key={p.id} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">{p.fullName}</h3>
                    <StatusText status={p.verificationStatus} />
                  </div>
                  <p className="text-xs text-[#64748B]">
                    {p.profession} · {p.city}, {p.state} · Starting {formatINR(p.startingPrice, language)}
                  </p>
                  <p className="text-xs text-[#64748B]">Documents: {p.documentsSubmitted.join(', ')}</p>
                </div>

                {canVerify && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {p.verificationStatus !== 'Verified' && (
                      <button
                        type="button"
                        onClick={() => adminUpdateVerification(p.id, 'Verified', 'Documents verified')}
                        className="px-3.5 py-2 rounded-lg bg-[#16A36A] text-white text-xs font-semibold"
                      >
                        Approve Verification
                      </button>
                    )}
                    {p.verificationStatus !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => adminUpdateVerification(p.id, 'Rejected', 'Incomplete documentation')}
                        className="px-3.5 py-2 rounded-lg border border-red-200 text-[#DC2626] text-xs font-medium"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminBookingsPage: React.FC = () => {
  const { bookings, updateBookingStatus, language, exportCsv } = useApp();
  const nav = useAdminSidebarNav();

  return (
    <AdminGuard>
      <DashboardLayout
        title="Booking Management"
        breadcrumb={['SEVA', 'Admin', 'Bookings']}
        navItems={nav}
        headerActions={
          <button
            type="button"
            onClick={() => exportCsv('bookings.csv', ['ID', 'Customer', 'Pro', 'Status', 'Total'], bookings.map((b) => [b.id, b.customerName, b.professionalName, b.status, b.totalAmount]))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium"
          >
            <Download className="w-4 h-4" /> Export
          </button>
        }
      >
        {bookings.length === 0 ? (
          <EmptyState title="No bookings recorded yet" description="Customer bookings across the platform will appear here." />
        ) : (
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5EAF1] dark:border-slate-800 text-xs text-[#64748B]">
                <tr>
                  <th className="py-3 px-4 font-medium">ID</th>
                  <th className="py-3 px-4 font-medium">Service</th>
                  <th className="py-3 px-4 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Professional</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-mono text-xs">{b.id}</td>
                    <td className="py-3 px-4">{b.serviceTitle}</td>
                    <td className="py-3 px-4">{b.customerName}</td>
                    <td className="py-3 px-4">{b.professionalName}</td>
                    <td className="py-3 px-4"><StatusText status={b.status} /></td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{formatINR(b.totalAmount, language)}</td>
                    <td className="py-3 px-4 text-right">
                      <button type="button" onClick={() => updateBookingStatus(b.id, 'Completed')} className="text-xs font-medium text-[#2563EB] hover:underline">
                        Mark Complete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminPaymentsPage: React.FC = () => {
  const { bookings, updateBookingStatus, language } = useApp();
  const nav = useAdminSidebarNav();

  return (
    <AdminGuard>
      <DashboardLayout title="Payments & Refunds" subtitle="Gateway ledger preview & refund triggers." breadcrumb={['SEVA', 'Admin', 'Payments']} navItems={nav}>
        {bookings.length === 0 ? (
          <EmptyState title="No payment transactions yet" description="Payment and refund records will appear here when bookings are placed." />
        ) : (
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5EAF1] dark:border-slate-800 text-xs text-[#64748B]">
                <tr>
                  <th className="py-3 px-4 font-medium">Booking</th>
                  <th className="py-3 px-4 font-medium">Method</th>
                  <th className="py-3 px-4 font-medium">Gateway State</th>
                  <th className="py-3 px-4 font-medium text-right">Total</th>
                  <th className="py-3 px-4 font-medium text-right">Refund</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 px-4 font-mono text-xs">{b.id}</td>
                    <td className="py-3 px-4">{b.paymentMethod}</td>
                    <td className="py-3 px-4"><StatusText status={b.paymentState} /></td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{formatINR(b.totalAmount, language)}</td>
                    <td className="py-3 px-4 text-right">
                      {b.paymentState !== 'Refunded' && (
                        <button type="button" onClick={() => updateBookingStatus(b.id, 'Cancelled')} className="text-xs font-medium text-[#DC2626] hover:underline">
                          Issue Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminCommissionPage: React.FC = () => {
  const { commissionRatePercent, setCommissionRatePercent, bookings, language } = useApp();
  const nav = useAdminSidebarNav();
  const [rateInput, setRateInput] = useState(commissionRatePercent);

  return (
    <AdminGuard>
      <DashboardLayout title="Commission Management" subtitle="Configure SEVA platform commission on eligible paid bookings (0% on free Community Help)." breadcrumb={['SEVA', 'Admin', 'Commission']} navItems={nav}>
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-5 max-w-xl">
          <FormField label="Platform Commission Percentage (%)" htmlFor="comm-rate" hint="Default SEVA rate is 2.0%. Free Community Help always remains 0%.">
            <div className="flex gap-3">
              <input
                id="comm-rate"
                type="number"
                step="0.5"
                min="0"
                max="10"
                value={rateInput}
                onChange={(e) => setRateInput(Number(e.target.value))}
                className="w-32 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm font-mono"
              />
              <button
                type="button"
                onClick={() => setCommissionRatePercent(rateInput)}
                className="px-5 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
              >
                Update Rate
              </button>
            </div>
          </FormField>

          <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 text-sm space-y-1">
            <p className="text-[#64748B]">Active Rate: <strong className="font-mono text-[#142B4A] dark:text-white">{commissionRatePercent}%</strong></p>
            <p className="text-[#64748B]">
              Total Preview Commission Recorded:{' '}
              <strong className="font-mono text-[#16A36A]">{formatINR(bookings.reduce((s, b) => s + b.platformCommission, 0), language)}</strong>
            </p>
          </div>
        </div>
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminReportsPage: React.FC = () => {
  const { auditLogs, communityRequests, categories } = useApp();
  const nav = useAdminSidebarNav();

  return (
    <AdminGuard>
      <DashboardLayout title="Reports, Moderation & Audit Logs" breadcrumb={['SEVA', 'Admin', 'Reports']} navItems={nav}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">Audit Trail</h2>
            <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-3 text-xs space-y-0.5">
                  <p className="font-medium text-[#142B4A] dark:text-white">{log.action}</p>
                  <p className="text-[#64748B]">{log.actor} ({log.actorRole}) · {log.target} · {log.timestamp}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-3">
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">
              Moderation & Categories Snapshot
            </h2>
            <p className="text-xs text-[#64748B]">Active Service Categories: {categories.length}</p>
            <p className="text-xs text-[#64748B]">Community Posts Monitored: {communityRequests.length}</p>
            <p className="text-xs text-[#64748B]">
              Flagged Community Posts: {communityRequests.filter((c) => c.reportedCount > 0).length}
            </p>
          </div>
        </div>
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminSupportPage: React.FC = () => {
  const { supportTickets, resolveSupportTicket } = useApp();
  const nav = useAdminSidebarNav();

  return (
    <AdminGuard>
      <DashboardLayout title="Support Tickets & Disputes" breadcrumb={['SEVA', 'Admin', 'Support']} navItems={nav}>
        <div className="space-y-3">
          {supportTickets.map((t) => (
            <div key={t.id} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="font-mono">{t.id}</span>
                  <span>·</span>
                  <span>{t.category}</span>
                  <span>·</span>
                  <StatusText status={t.status} />
                </div>
                <p className="font-semibold text-sm text-[#142B4A] dark:text-white">{t.subject}</p>
                <p className="text-xs text-[#64748B]">Raised by {t.raisedBy} on {t.createdAt}</p>
              </div>
              {t.status !== 'Resolved' && (
                <button
                  type="button"
                  onClick={() => resolveSupportTicket(t.id)}
                  className="px-4 py-2 rounded-lg bg-[#16A36A] text-white text-xs font-semibold shrink-0"
                >
                  Mark Resolved
                </button>
              )}
            </div>
          ))}
        </div>
      </DashboardLayout>
    </AdminGuard>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { categories, showToast } = useApp();
  const nav = useAdminSidebarNav();
  const [bannerText, setBannerText] = useState('0% fee on free Community Help · Transparent 2% commission on paid bookings');
  const [couponCode, setCouponCode] = useState('SEVAINDIA');

  return (
    <AdminGuard>
      <DashboardLayout title="Platform Settings, CMS, Banners & Languages" breadcrumb={['SEVA', 'Admin', 'Settings']} navItems={nav}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">Banners & Coupons (Preview)</h2>
            <FormField label="Announcement Banner Copy" htmlFor="adm-banner">
              <input id="adm-banner" value={bannerText} onChange={(e) => setBannerText(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
            </FormField>
            <FormField label="Active Promo Coupon" htmlFor="adm-coupon">
              <input id="adm-coupon" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm font-mono" />
            </FormField>
            <button type="button" onClick={() => showToast({ type: 'success', title: 'Platform CMS & banner config saved (Preview)' })} className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
              Save Platform Settings
            </button>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">
              Active Languages ({SUPPORTED_LANGUAGES.length}) & Categories ({categories.length})
            </h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Languages: {SUPPORTED_LANGUAGES.map((l) => l.name).join(', ')}
            </p>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Categories: {categories.map((c) => c.name).join(', ')}
            </p>
          </div>
        </div>
      </DashboardLayout>
    </AdminGuard>
  );
};
