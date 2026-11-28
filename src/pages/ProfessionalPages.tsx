import React, { useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  Plus,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { DashboardLayout, SidebarNavItem } from '../components/layout/DashboardLayout';
import { DemoNoticeBar, EmptyState, FormField, StatusText } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { INDIAN_STATES_CITIES } from '../data/demoData';
import { formatINR } from '../i18n/translations';

export function useProSidebarNav(): SidebarNavItem[] {
  return [
    { label: 'Overview', path: '/pro/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Manage Services', path: '/pro/services', icon: <Briefcase className="w-4 h-4" /> },
    { label: 'Availability', path: '/pro/availability', icon: <Calendar className="w-4 h-4" /> },
    { label: 'Earnings & Payouts', path: '/pro/earnings', icon: <Wallet className="w-4 h-4" /> },
    { label: 'Verification Status', path: '/pro/verification', icon: <ShieldCheck className="w-4 h-4" /> },
    { label: 'Messages', path: '/messages', icon: <MessageSquare className="w-4 h-4" /> },
  ];
}

export const BecomeProfessionalPage: React.FC = () => {
  const { navigate, commissionRatePercent } = useApp();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <div className="rounded-xl bg-[#142B4A] text-white p-8 sm:p-12 space-y-6">
        <p className="text-xs font-semibold text-emerald-300">SEVA Partner Program · Keep {100 - commissionRatePercent}% of Every Booking</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl [text-wrap:balance]">
          Turn Your Skills Into Opportunities.
        </h1>
        <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
          Register as a local electrician, tutor, carpenter, designer, cleaner, or specialist. Set your own rates, choose your working localities, and receive transparent payouts.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/pro/register')}
            className="px-6 py-3 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold"
          >
            Start Professional Registration
          </button>
          <button
            type="button"
            onClick={() => navigate('/pro/dashboard')}
            className="px-5 py-3 rounded-lg border border-white/25 text-white hover:bg-white/10 text-sm font-semibold"
          >
            Open Professional Dashboard
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { step: '01', title: 'Complete Application & KYC', desc: 'Share your trade skills, service localities, base pricing, and submit identity/trade documents for review.' },
          { step: '02', title: 'Admin Verification Approval', desc: 'A Verification Manager reviews your documents before enabling your Admin Verified status. No fake badges.' },
          { step: '03', title: 'Accept Bookings & Earn 98%', desc: `Manage bookings, prevent slot clashes, and track transparent ${commissionRatePercent}% platform commission deductions.` },
        ].map((item) => (
          <div key={item.step} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-2">
            <span className="font-mono text-xs font-semibold text-[#2563EB]">Step {item.step}</span>
            <h2 className="font-display font-bold text-lg text-[#142B4A] dark:text-white">{item.title}</h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProfessionalRegistrationPage: React.FC = () => {
  const { categories, registerProfessional, navigate } = useApp();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState('Karnataka');
  const [city, setCity] = useState('Bengaluru');
  const [address, setAddress] = useState('');
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug || 'electrician');
  const [profession, setProfession] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [bio, setBio] = useState('');
  const [startingPrice, setStartingPrice] = useState(399);
  const [workingLocations, setWorkingLocations] = useState('');
  const [availabilityDays, setAvailabilityDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [docIdName, setDocIdName] = useState('Government ID (Pending Upload Integration)');
  const [error, setError] = useState('');

  const toggleDay = (day: string) => {
    setAvailabilityDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.includes('@') || !profession.trim() || !bio.trim()) {
      setError('Please complete all required personal, trade, and service description fields.');
      return;
    }
    registerProfessional({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      state,
      city,
      address: address.trim() || city,
      categorySlug,
      profession: profession.trim(),
      skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      experienceYears,
      bio: bio.trim(),
      startingPrice,
      availabilityDays,
      availabilitySlots: ['09:30 AM', '12:00 PM', '03:30 PM', '05:30 PM'],
      workingLocations: workingLocations.split(',').map((s) => s.trim()).filter(Boolean).length
        ? workingLocations.split(',').map((s) => s.trim()).filter(Boolean)
        : [city],
      documentsSubmitted: [docIdName],
    });
    navigate('/pro/verification');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white">
          Professional Registration
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
          Submit your skills and documents. Profiles remain in Pending Verification until reviewed by a SEVA administrator.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Full Name" htmlFor="pr-name" required>
            <input id="pr-name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
          <FormField label="Profession Title" htmlFor="pr-title" required>
            <input id="pr-title" value={profession} onChange={(e) => setProfession(e.target.value)} placeholder="e.g., Certified Plumber" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Mobile Number" htmlFor="pr-phone" required>
            <input id="pr-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98..." className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
          <FormField label="Email Address" htmlFor="pr-email" required>
            <input id="pr-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="State" htmlFor="pr-state" required>
            <select
              id="pr-state"
              value={state}
              onChange={(e) => {
                const st = e.target.value;
                setState(st);
                setCity(INDIAN_STATES_CITIES[st]?.[0] || '');
              }}
              className="w-full px-3 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm"
            >
              {Object.keys(INDIAN_STATES_CITIES).map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </FormField>
          <FormField label="City" htmlFor="pr-city" required>
            <select id="pr-city" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm">
              {(INDIAN_STATES_CITIES[state] || [city]).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>
          <FormField label="Service Category" htmlFor="pr-cat" required>
            <select id="pr-cat" value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm">
              {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </FormField>
        </div>

        <FormField label="Street Address" htmlFor="pr-addr">
          <input id="pr-addr" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Locality, Landmark, PIN" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Experience (Years)" htmlFor="pr-exp">
            <input id="pr-exp" type="number" min={0} max={50} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm font-mono" />
          </FormField>
          <FormField label="Starting Charge (INR)" htmlFor="pr-price">
            <input id="pr-price" type="number" min={99} value={startingPrice} onChange={(e) => setStartingPrice(Number(e.target.value))} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm font-mono" />
          </FormField>
          <FormField label="Working Localities" htmlFor="pr-locs">
            <input id="pr-locs" value={workingLocations} onChange={(e) => setWorkingLocations(e.target.value)} placeholder="Comma-separated areas" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
        </div>

        <FormField label="Key Skills (comma-separated)" htmlFor="pr-skills">
          <input id="pr-skills" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="e.g., Pipe Repair, Tap Fitting, Tank Cleaning" className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
        </FormField>

        <FormField label="Service Description" htmlFor="pr-bio" required>
          <textarea id="pr-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Explain your expertise, tools, and work standards..." className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
        </FormField>

        <FormField label="Weekly Availability" htmlFor="pr-days">
          <div className="flex flex-wrap gap-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => toggleDay(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  availabilityDays.includes(d)
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'border-[#E5EAF1] dark:border-slate-700 text-[#64748B]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
          <FormField label="Identity / Trade Document" htmlFor="pr-doc" hint="Secure cloud document storage connects at backend integration.">
            <select id="pr-doc" value={docIdName} onChange={(e) => setDocIdName(e.target.value)} className="w-full px-3 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm">
              <option>Government ID (Pending Upload Integration)</option>
              <option>Trade / Skill Certificate</option>
              <option>Business GST / Udyam Certificate</option>
            </select>
          </FormField>
          <div className="rounded-lg bg-[#F7F9FC] dark:bg-slate-900 p-3.5 text-xs text-[#64748B] dark:text-slate-400">
            <strong className="text-[#142B4A] dark:text-white block mb-1">Bank & Payout Onboarding</strong>
            Bank accounts and UPI settlements are onboarded strictly via our regulated payment partner KYC link—SEVA never stores raw bank credentials in browser forms.
          </div>
        </div>

        {error && <p className="text-xs text-[#DC2626]">{error}</p>}

        <button type="submit" className="w-full py-3 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold">
          Submit for Admin Verification
        </button>
      </form>
    </div>
  );
};

export const ProfessionalDashboardOverview: React.FC = () => {
  const { professionals, bookings, currentUser, updateBookingStatus, language, navigate } = useApp();
  const nav = useProSidebarNav();
  const pro = professionals.find((p) => p.userId === currentUser?.id) || professionals[0];

  if (!pro) {
    return (
      <DashboardLayout
        title="Professional Workspace"
        subtitle="Manage your service offerings, schedule, and customer bookings."
        breadcrumb={['SEVA', 'Professional', 'Overview']}
        navItems={nav}
      >
        <EmptyState
          title="No professional profile registered yet"
          description="Register your trade profile to manage services, availability, and bookings."
          actionLabel="Register as a Professional"
          onAction={() => navigate('/pro/register')}
        />
      </DashboardLayout>
    );
  }

  const proBookings = bookings.filter((b) => b.professionalId === pro.id);
  const netEarnings = proBookings
    .filter((b) => b.status === 'Completed' || b.status === 'Confirmed')
    .reduce((acc, b) => acc + b.professionalEarnings, 0);

  return (
    <DashboardLayout
      title={`Professional Workspace · ${pro.fullName}`}
      subtitle={`${pro.profession} · ${pro.city}`}
      breadcrumb={['SEVA', 'Professional', 'Overview']}
      navItems={nav}
      headerActions={<StatusText status={pro.verificationStatus} />}
    >
      <DemoNoticeBar compact />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Booking Requests', val: proBookings.filter((b) => b.status === 'Pending').length },
          { label: 'Active / Confirmed', val: proBookings.filter((b) => b.status === 'Confirmed').length },
          { label: 'Completed Jobs', val: proBookings.filter((b) => b.status === 'Completed').length },
          { label: 'Net Earnings (Preview)', val: formatINR(netEarnings, language) },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5">
            <p className="text-xs text-[#64748B] dark:text-slate-400">{kpi.label}</p>
            <p className="font-mono text-xl sm:text-2xl font-bold text-[#142B4A] dark:text-white tabular-nums mt-1">{kpi.val}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#142B4A] dark:text-white">Booking Queue</h2>
          <button type="button" onClick={() => navigate('/pro/services')} className="text-xs font-semibold text-[#2563EB] hover:underline">
            Manage Services
          </button>
        </div>
        {proBookings.length === 0 ? (
          <EmptyState title="No booking requests yet" description="New customer requests will appear here." />
        ) : (
          <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
            {proBookings.map((b) => (
              <div key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-mono">{b.id}</span>
                    <span>·</span>
                    <StatusText status={b.status} />
                  </div>
                  <p className="font-semibold text-sm text-[#142B4A] dark:text-white">{b.serviceTitle}</p>
                  <p className="text-xs text-[#64748B]">
                    Customer: {b.customerName} · {b.date} at {b.timeSlot} · {b.location}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {b.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Confirmed')}
                        className="px-3 py-1.5 rounded-lg bg-[#16A36A] text-white text-xs font-medium"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'Rejected')}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-[#DC2626] text-xs font-medium"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {b.status === 'Confirmed' && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.id, 'Completed')}
                      className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium"
                    >
                      Mark Completed
                    </button>
                  )}
                  <span className="font-mono text-sm font-semibold text-[#142B4A] dark:text-white tabular-nums pl-2">
                    {formatINR(b.professionalEarnings, language)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const ManageServicesPage: React.FC = () => {
  const { services, professionals, currentUser, categories, addServiceListing, language, navigate } = useApp();
  const nav = useProSidebarNav();
  const pro = professionals.find((p) => p.userId === currentUser?.id) || professionals[0];

  const [title, setTitle] = useState('');
  const [price, setPrice] = useState(499);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [description, setDescription] = useState('');

  if (!pro) {
    return (
      <DashboardLayout title="Manage Services" subtitle="Create and maintain your paid service offerings." breadcrumb={['SEVA', 'Professional', 'Services']} navItems={nav}>
        <EmptyState
          title="Register as a professional first"
          description="Create your professional profile before publishing paid service packages."
          actionLabel="Register as a Professional"
          onAction={() => navigate('/pro/register')}
        />
      </DashboardLayout>
    );
  }

  const myServices = services.filter((s) => s.professionalId === pro.id);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    addServiceListing({
      professionalId: pro.id,
      categorySlug: pro.categorySlug || categories[0].slug,
      title: title.trim(),
      description: description.trim(),
      price,
      durationMinutes,
      city: pro.city,
      includes: ['Standard safety check', 'Transparent upfront pricing'],
    });
    setTitle('');
    setDescription('');
  };

  return (
    <DashboardLayout title="Manage Services" subtitle="Create and maintain your paid service offerings." breadcrumb={['SEVA', 'Professional', 'Services']} navItems={nav}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleAdd} className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-4 h-fit">
          <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#2563EB]" /> Add Service Package
          </h2>
          <FormField label="Service Title" htmlFor="ms-title" required>
            <input id="ms-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Ceiling Fan Installation" className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Price (INR)" htmlFor="ms-price">
              <input id="ms-price" type="number" min={99} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm font-mono" />
            </FormField>
            <FormField label="Duration (Mins)" htmlFor="ms-dur">
              <input id="ms-dur" type="number" min={15} step={15} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm font-mono" />
            </FormField>
          </div>
          <FormField label="Description" htmlFor="ms-desc" required>
            <textarea id="ms-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
          </FormField>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold">Publish Listing</button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {myServices.length === 0 ? (
            <EmptyState
              title="No service packages yet"
              description="Use the form on the left to publish your first service offering."
            />
          ) : (
            myServices.map((s) => (
              <div key={s.id} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">{s.title}</h3>
                  <p className="text-xs text-[#64748B] mt-1">{s.durationMinutes} mins · {s.city}</p>
                  <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">{s.description}</p>
                </div>
                <span className="font-mono font-semibold text-base text-[#142B4A] dark:text-white tabular-nums shrink-0">
                  {formatINR(s.price, language)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const ManageAvailabilityPage: React.FC = () => {
  const { professionals, currentUser, toggleProfessionalAvailability, showToast, navigate } = useApp();
  const nav = useProSidebarNav();
  const pro = professionals.find((p) => p.userId === currentUser?.id) || professionals[0];

  if (!pro) {
    return (
      <DashboardLayout title="Manage Availability" subtitle="Set active working days to prevent conflicting bookings." breadcrumb={['SEVA', 'Professional', 'Availability']} navItems={nav}>
        <EmptyState
          title="No professional profile found"
          description="Register as a professional to configure your weekly availability and booking slots."
          actionLabel="Register as a Professional"
          onAction={() => navigate('/pro/register')}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Manage Availability" subtitle="Set active working days to prevent conflicting bookings." breadcrumb={['SEVA', 'Professional', 'Availability']} navItems={nav}>
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-6 max-w-2xl">
        <div>
          <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">Working Days</h2>
          <p className="text-xs text-[#64748B] mt-1">Toggle days when customers can book time slots with you.</p>
          <div className="flex flex-wrap gap-2.5 mt-4">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => {
              const active = pro.availabilityDays.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleProfessionalAvailability(pro.id, d)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    active ? 'bg-[#16A36A] text-white border-[#16A36A]' : 'border-[#E5EAF1] dark:border-slate-700 text-[#64748B]'
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800">
          <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#2563EB]" /> Daily Time Slots
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 mt-2">{pro.availabilitySlots.join(' · ')}</p>
          <button
            type="button"
            onClick={() => showToast({ type: 'success', title: 'Availability schedule saved' })}
            className="mt-4 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
          >
            Save Availability
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const EarningsPage: React.FC = () => {
  const { bookings, professionals, currentUser, commissionRatePercent, language } = useApp();
  const nav = useProSidebarNav();
  const pro = professionals.find((p) => p.userId === currentUser?.id) || professionals[0];
  const proBookings = pro ? bookings.filter((b) => b.professionalId === pro.id) : [];

  const totalBase = proBookings.reduce((s, b) => s + b.baseAmount, 0);
  const totalCommission = proBookings.reduce((s, b) => s + b.platformCommission, 0);
  const totalNet = proBookings.reduce((s, b) => s + b.professionalEarnings, 0);

  return (
    <DashboardLayout title="Earnings & Commission Ledger" subtitle={`Transparent ${commissionRatePercent}% SEVA commission itemized per booking.`} breadcrumb={['SEVA', 'Professional', 'Earnings']} navItems={nav}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5">
          <p className="text-xs text-[#64748B]">Gross Service Value</p>
          <p className="font-mono text-2xl font-bold text-[#142B4A] dark:text-white tabular-nums mt-1">{formatINR(totalBase, language)}</p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5">
          <p className="text-xs text-[#64748B]">SEVA Commission ({commissionRatePercent}%)</p>
          <p className="font-mono text-2xl font-bold text-[#2563EB] tabular-nums mt-1">{formatINR(totalCommission, language)}</p>
        </div>
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5">
          <p className="text-xs text-[#64748B]">Net Professional Earnings</p>
          <p className="font-mono text-2xl font-bold text-[#16A36A] tabular-nums mt-1">{formatINR(totalNet, language)}</p>
        </div>
      </div>

      {proBookings.length === 0 ? (
        <EmptyState title="No earnings recorded yet" description="Completed and active bookings for your services will appear in this ledger." />
      ) : (
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E5EAF1] dark:border-slate-800 text-xs text-[#64748B]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Booking ID</th>
                <th className="py-3.5 px-4 font-medium">Service</th>
                <th className="py-3.5 px-4 font-medium text-right">Base Fee</th>
                <th className="py-3.5 px-4 font-medium text-right">Platform Fee ({commissionRatePercent}%)</th>
                <th className="py-3.5 px-4 font-medium text-right">Your Earnings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
              {proBookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 px-4 font-mono text-xs">{b.id}</td>
                  <td className="py-3 px-4">{b.serviceTitle}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">{formatINR(b.baseAmount, language)}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#64748B]">-{formatINR(b.platformCommission, language)}</td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#16A36A]">{formatINR(b.professionalEarnings, language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

export const ProfessionalVerificationPage: React.FC = () => {
  const { professionals, currentUser, navigate } = useApp();
  const nav = useProSidebarNav();
  const pendingOrFirst =
    professionals.find((p) => p.userId === currentUser?.id) ||
    professionals.find((p) => p.verificationStatus === 'Pending Verification') ||
    professionals[0];

  if (!pendingOrFirst) {
    return (
      <DashboardLayout title="Verification Status" subtitle="Admin review is mandatory before receiving an Admin Verified status." breadcrumb={['SEVA', 'Professional', 'Verification']} navItems={nav}>
        <EmptyState
          title="No verification application found"
          description="Submit your professional registration to start admin KYC and trade credential verification."
          actionLabel="Register as a Professional"
          onAction={() => navigate('/pro/register')}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Verification Status" subtitle="Admin review is mandatory before receiving an Admin Verified status." breadcrumb={['SEVA', 'Professional', 'Verification']} navItems={nav}>
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-5 max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-[#142B4A] dark:text-white">{pendingOrFirst.fullName}</h2>
            <p className="text-sm text-[#64748B]">{pendingOrFirst.profession} · {pendingOrFirst.city}</p>
          </div>
          <StatusText status={pendingOrFirst.verificationStatus} />
        </div>

        <div className="space-y-2 text-sm text-[#64748B] dark:text-slate-300">
          <p><strong className="text-[#142B4A] dark:text-white">Submitted Documents:</strong> {pendingOrFirst.documentsSubmitted.join(', ')}</p>
          <p><strong className="text-[#142B4A] dark:text-white">Payout Partner KYC:</strong> {pendingOrFirst.payoutOnboardingStatus}</p>
        </div>

        <div className="rounded-lg bg-[#F7F9FC] dark:bg-slate-900 p-4 text-xs text-[#64748B] dark:text-slate-400 flex items-start gap-2.5">
          <IndianRupee className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <span>
            Verification is granted strictly by an authorised SEVA Verification Manager in the Admin Portal—unverified applicants are never shown as verified to customers.
          </span>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/pro/dashboard')} className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold">
            Go to Pro Dashboard
          </button>
          <button type="button" onClick={() => navigate('/admin/login')} className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium">
            Review in Admin Console
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};
