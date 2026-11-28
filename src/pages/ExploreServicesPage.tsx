import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  Languages,
  MapPin,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { CategoryIcon, ProfessionalCard, SearchBar } from '../components/cards/ServiceCards';
import { DemoNoticeBar, EmptyState, FormField, Modal, SafeImage, StatusText } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { formatINR } from '../i18n/translations';
import { ProfessionalProfile, ServiceListing } from '../types';

export const BookingModal: React.FC<{
  open: boolean;
  onClose: () => void;
  initialServiceId?: string;
  initialProfessionalId?: string;
}> = ({ open, onClose, initialServiceId, initialProfessionalId }) => {
  const { services, professionals, commissionRatePercent, createBooking, navigate, language } = useApp();

  const candidateServices = useMemo(() => {
    if (initialProfessionalId) {
      return services.filter((s) => s.professionalId === initialProfessionalId && s.isActive);
    }
    return services.filter((s) => s.isActive);
  }, [initialProfessionalId, services]);

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || candidateServices[0]?.id || services[0]?.id || ''
  );
  const [date, setDate] = useState('2026-12-05');
  const [timeSlot, setTimeSlot] = useState('11:30 AM');
  const [location, setLocation] = useState('Indiranagar, Bengaluru');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking' | 'PayLater'>('UPI');
  const [errorMsg, setErrorMsg] = useState('');
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      const fallbackId = initialServiceId || candidateServices[0]?.id || services[0]?.id || '';
      setSelectedServiceId(fallbackId);
      setErrorMsg('');
      setCreatedBookingId(null);
    }
  }, [open, initialServiceId, candidateServices, services]);

  const activeService: ServiceListing | undefined =
    services.find((s) => s.id === selectedServiceId) || candidateServices[0];
  const activePro: ProfessionalProfile | undefined = professionals.find(
    (p) => p.id === (activeService?.professionalId || initialProfessionalId)
  );

  const base = activeService?.price ?? activePro?.startingPrice ?? 399;
  const commission = Math.round((base * commissionRatePercent) / 100);
  const gatewayFee = paymentMethod === 'PayLater' ? 0 : Math.max(5, Math.round(base * 0.015));
  const gst = Math.round((commission + gatewayFee) * 0.18);
  const total = base + gatewayFee + gst;
  const proEarnings = base - commission;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeService) {
      setErrorMsg('Please select a service first.');
      return;
    }
    if (!date || !timeSlot || !location.trim()) {
      setErrorMsg('Please enter date, time slot, and service location.');
      return;
    }
    const res = createBooking({
      serviceId: activeService.id,
      date,
      timeSlot,
      location: location.trim(),
      notes: notes.trim(),
      paymentMethod,
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not complete booking.');
      return;
    }
    setCreatedBookingId(res.booking?.id || null);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={createdBookingId ? 'Booking Request Submitted' : 'Book Service'}
      subtitle={activePro ? `${activePro.fullName} · ${activePro.city}` : 'Transparent pricing & double-booking protection'}
      maxWidthClass="max-w-xl"
    >
      {createdBookingId ? (
        <div className="space-y-5 py-2">
          <div className="rounded-xl bg-[#16A36A]/10 border border-[#16A36A]/25 p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#16A36A] shrink-0 mt-0.5" />
            <div>
              <p className="font-display font-semibold text-base text-[#142B4A] dark:text-white">
                Reference {createdBookingId}
              </p>
              <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">
                Your booking request for {date} at {timeSlot} is recorded in preview mode. No live card or UPI charge was processed.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(`/dashboard/bookings/${createdBookingId}`);
              }}
              className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1746A2]"
            >
              View Booking Details
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182230] dark:text-slate-200"
            >
              Done
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConfirm} className="space-y-4">
          {candidateServices.length > 0 && (
            <FormField label="Select Service" htmlFor="bk-service" required>
              <select
                id="bk-service"
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                {candidateServices.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.title} — {formatINR(srv.price, language)}
                  </option>
                ))}
              </select>
            </FormField>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Preferred Date" htmlFor="bk-date" required>
              <input
                id="bk-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              />
            </FormField>
            <FormField label="Available Time Slot" htmlFor="bk-slot" required>
              <select
                id="bk-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                {(activePro?.availabilitySlots || ['09:00 AM', '11:30 AM', '03:00 PM', '05:30 PM']).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Service Location / Address" htmlFor="bk-loc" required>
            <input
              id="bk-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="House/Flat No, Street, Locality, City"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <FormField label="Additional Information (Optional)" htmlFor="bk-notes">
            <textarea
              id="bk-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe the issue, floor/access instructions, or material notes..."
              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <FormField label="Payment Method (Gateway Preview)" htmlFor="bk-pay">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['UPI', 'Card', 'NetBanking', 'PayLater'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors ${
                    paymentMethod === m
                      ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400'
                      : 'border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-slate-300'
                  }`}
                >
                  {m === 'NetBanking' ? 'Net Banking' : m === 'PayLater' ? 'Pay at Visit' : m}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-1">
              SEVA never stores card numbers or UPI PINs. Gateway settlement activates upon backend integration.
            </p>
          </FormField>

          {/* Transparent Pricing Breakdown */}
          <div className="rounded-xl bg-[#F7F9FC] dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 p-4 space-y-2 text-xs">
            <p className="font-semibold text-[#142B4A] dark:text-white">Transparent Pricing & Fee Breakdown</p>
            <div className="flex justify-between text-[#64748B] dark:text-slate-400">
              <span>Service Base Charge</span>
              <span className="font-mono tabular-nums text-[#182230] dark:text-slate-200">{formatINR(base, language)}</span>
            </div>
            <div className="flex justify-between text-[#64748B] dark:text-slate-400">
              <span>Professional Net Earnings ({100 - commissionRatePercent}%)</span>
              <span className="font-mono tabular-nums text-[#16A36A]">{formatINR(proEarnings, language)}</span>
            </div>
            <div className="flex justify-between text-[#64748B] dark:text-slate-400">
              <span>SEVA Platform Commission ({commissionRatePercent}% included in base)</span>
              <span className="font-mono tabular-nums">{formatINR(commission, language)}</span>
            </div>
            <div className="flex justify-between text-[#64748B] dark:text-slate-400">
              <span>Payment Gateway Charge</span>
              <span className="font-mono tabular-nums">{formatINR(gatewayFee, language)}</span>
            </div>
            <div className="flex justify-between text-[#64748B] dark:text-slate-400">
              <span>Applicable GST on Platform/Gateway Fee</span>
              <span className="font-mono tabular-nums">{formatINR(gst, language)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E5EAF1] dark:border-slate-800 font-semibold text-sm text-[#142B4A] dark:text-white">
              <span>Total Payable</span>
              <span className="font-mono tabular-nums">{formatINR(total, language)}</span>
            </div>
          </div>

          {errorMsg && (
            <div role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 text-xs text-[#DC2626] dark:text-red-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182230] dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold transition-colors"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export const ExploreServicesPage: React.FC<{
  initialQuery?: string;
  initialLocation?: string;
  categorySlug?: string;
  onBookPro: (proId: string, serviceId?: string) => void;
}> = ({ initialQuery = '', initialLocation = '', categorySlug, onBookPro }) => {
  const { categories, professionals, services, navigate, language } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [locationFilter, setLocationFilter] = useState(initialLocation);
  const [selectedCategory, setSelectedCategory] = useState(categorySlug || 'all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [minExperience, setMinExperience] = useState(0);
  const [availabilityDay, setAvailabilityDay] = useState('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc' | 'rating'>('recommended');

  React.useEffect(() => {
    setSelectedCategory(categorySlug || 'all');
  }, [categorySlug]);

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const filteredProfessionals = useMemo(() => {
    return professionals
      .filter((pro) => {
        if (selectedCategory !== 'all' && pro.categorySlug !== selectedCategory) return false;
        if (verifiedOnly && pro.verificationStatus !== 'Verified') return false;
        if (pro.startingPrice > maxPrice) return false;
        if (pro.experienceYears < minExperience) return false;
        if (availabilityDay !== 'all' && !pro.availabilityDays.includes(availabilityDay)) return false;

        if (query.trim()) {
          const q = query.trim().toLowerCase();
          const proServices = services.filter((s) => s.professionalId === pro.id).map((s) => s.title.toLowerCase()).join(' ');
          const haystack = `${pro.fullName} ${pro.profession} ${pro.skills.join(' ')} ${pro.bio} ${proServices}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        if (locationFilter.trim()) {
          const loc = locationFilter.trim().toLowerCase();
          const locHaystack = `${pro.city} ${pro.state} ${pro.workingLocations.join(' ')}`.toLowerCase();
          if (!locHaystack.includes(loc)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.startingPrice - b.startingPrice;
        if (sortBy === 'price-desc') return b.startingPrice - a.startingPrice;
        if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
        // Recommended: verified first, then rating
        if (a.verificationStatus === 'Verified' && b.verificationStatus !== 'Verified') return -1;
        if (b.verificationStatus === 'Verified' && a.verificationStatus !== 'Verified') return 1;
        return (b.rating || 0) - (a.rating || 0);
      });
  }, [professionals, selectedCategory, verifiedOnly, maxPrice, minExperience, availabilityDay, query, locationFilter, services, sortBy]);

  const matchingServices = useMemo(() => {
    return services.filter((s) => {
      if (selectedCategory !== 'all' && s.categorySlug !== selectedCategory) return false;
      if (s.price > maxPrice) return false;
      if (query.trim() && !`${s.title} ${s.description}`.toLowerCase().includes(query.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [services, selectedCategory, maxPrice, query]);

  const clearFilters = () => {
    setQuery('');
    setLocationFilter('');
    setSelectedCategory('all');
    setVerifiedOnly(false);
    setMaxPrice(2000);
    setMinExperience(0);
    setAvailabilityDay('all');
    setSortBy('recommended');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <DemoNoticeBar compact />

      <div className="space-y-4">
        {activeCategoryObj ? (
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
              <CategoryIcon name={activeCategoryObj.iconName} className="w-6 h-6" />
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All Service Categories
              </button>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white">
                {activeCategoryObj.name}
              </h1>
              <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">{activeCategoryObj.description}</p>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white">
              Explore Local Services & Professionals
            </h1>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
              Discover verified technicians, tutors, designers, and home specialists across Indian cities.
            </p>
          </div>
        )}

        <SearchBar
          initialQuery={query}
          initialLocation={locationFilter}
          onSearch={(q, loc) => {
            setQuery(q);
            setLocationFilter(loc);
          }}
        />
      </div>

      {/* Filters + Results Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-display font-semibold text-sm text-[#142B4A] dark:text-white">
              <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
              Filters
            </span>
            <button type="button" onClick={clearFilters} className="text-xs font-medium text-[#2563EB] hover:underline">
              Clear all
            </button>
          </div>

          <FormField label="Category" htmlFor="filter-cat">
            <select
              id="filter-cat"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            >
              <option value="all">All 15 Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </FormField>

          <label className="flex items-center gap-2.5 text-sm text-[#182230] dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="rounded border-slate-300 text-[#2563EB] w-4 h-4"
            />
            <span>Admin Verified only</span>
          </label>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium text-[#182230] dark:text-slate-200">Max Starting Price</span>
              <span className="font-mono tabular-nums text-[#2563EB]">{formatINR(maxPrice, language)}</span>
            </div>
            <input
              type="range"
              min={200}
              max={2000}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#2563EB]"
            />
          </div>

          <FormField label="Minimum Experience" htmlFor="filter-exp">
            <select
              id="filter-exp"
              value={minExperience}
              onChange={(e) => setMinExperience(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            >
              <option value={0}>Any experience</option>
              <option value={3}>3+ years</option>
              <option value={5}>5+ years</option>
              <option value={8}>8+ years</option>
            </select>
          </FormField>

          <FormField label="Availability Day" htmlFor="filter-day">
            <select
              id="filter-day"
              value={availabilityDay}
              onChange={(e) => setAvailabilityDay(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            >
              <option value="all">Any day</option>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </FormField>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#64748B] dark:text-slate-400 tabular-nums">
              Showing <strong className="text-[#142B4A] dark:text-white">{filteredProfessionals.length}</strong> professionals &{' '}
              <strong className="text-[#142B4A] dark:text-white">{matchingServices.length}</strong> service packages
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="sort-by" className="text-xs text-[#64748B] dark:text-slate-400">Sort:</label>
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-medium text-[#182230] dark:text-white"
              >
                <option value="recommended">Recommended (Verified First)</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {filteredProfessionals.length === 0 ? (
            professionals.length === 0 ? (
              <EmptyState
                title="No registered professionals yet"
                description="Verified professionals who register and pass admin verification will appear here."
                actionLabel="Become a Professional"
                onAction={() => navigate('/pro/register')}
              />
            ) : (
              <EmptyState
                title="No matching professionals found"
                description="Try widening your city filter, resetting max price, or clearing the search keyword."
                actionLabel="Clear Filters"
                onAction={clearFilters}
              />
            )
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredProfessionals.map((pro) => (
                <ProfessionalCard
                  key={pro.id}
                  professional={pro}
                  onViewProfile={() => navigate(`/professionals/${pro.id}`)}
                  onBookNow={() => onBookPro(pro.id)}
                />
              ))}
            </div>
          )}

          {/* Service Listings Section */}
          {matchingServices.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-[#E5EAF1] dark:border-slate-800">
              <h2 className="font-display text-xl font-bold text-[#142B4A] dark:text-white">
                Service Packages
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matchingServices.map((srv) => {
                  const pro = professionals.find((p) => p.id === srv.professionalId);
                  return (
                    <div
                      key={srv.id}
                      className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {srv.city} · {srv.durationMinutes} mins · {pro?.fullName}
                        </p>
                        <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">
                          {srv.title}
                        </h3>
                        <p className="text-sm text-[#64748B] dark:text-slate-400 line-clamp-2">{srv.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
                        <span className="font-mono font-semibold text-base text-[#142B4A] dark:text-white tabular-nums">
                          {formatINR(srv.price, language)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/services/${srv.id}`)}
                            className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182230] dark:text-slate-200"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => onBookPro(srv.professionalId, srv.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium hover:bg-[#1746A2]"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ServiceDetailsPage: React.FC<{
  serviceId: string;
  onBookService: (proId: string, serviceId: string) => void;
}> = ({ serviceId, onBookService }) => {
  const { services, professionals, navigate, language, commissionRatePercent } = useApp();
  const srv = services.find((s) => s.id === serviceId);
  const pro = professionals.find((p) => p.id === srv?.professionalId);

  if (!srv || !pro) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Service not found"
          description="This service listing may have been removed or is unavailable."
          actionLabel="Explore Services"
          onAction={() => navigate('/services')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('/services')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Services
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              {srv.city} · {srv.durationMinutes} minutes estimated duration{srv.isDemoData ? ' · Preview Listing' : ''}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white">
              {srv.title}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed pt-1">
              {srv.description}
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E5EAF1] dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-[#142B4A] dark:text-white">What’s Included</h2>
            <ul className="space-y-2">
              {srv.includes.map((inc) => (
                <li key={inc} className="flex items-center gap-2.5 text-sm text-[#182230] dark:text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="lg:col-span-4 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-5">
          <div>
            <span className="text-xs text-[#64748B] dark:text-slate-400">Service Fee</span>
            <p className="font-mono text-3xl font-bold text-[#142B4A] dark:text-white tabular-nums mt-0.5">
              {formatINR(srv.price, language)}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
              Includes {commissionRatePercent}% SEVA platform fee; gateway & taxes itemized at checkout.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-3">
              <SafeImage
                src={pro.avatarUrl}
                alt={pro.fullName}
                fallbackText={pro.avatarInitials}
                className="w-11 h-11 rounded-xl object-cover border border-[#E5EAF1] dark:border-slate-700"
              />
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#142B4A] dark:text-white truncate">{pro.fullName}</p>
                <StatusText status={pro.verificationStatus} />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBookService(pro.id, srv.id)}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold transition-colors"
            >
              Book This Service
            </button>
            <button
              type="button"
              onClick={() => navigate(`/professionals/${pro.id}`)}
              className="w-full py-2.5 px-4 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182230] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-slate-800"
            >
              View Full Profile
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const ProfessionalProfilePage: React.FC<{
  proId: string;
  onBookPro: (proId: string, serviceId?: string) => void;
}> = ({ proId, onBookPro }) => {
  const {
    professionals,
    services,
    reviews,
    navigate,
    language,
    startConversationWithPro,
    showToast,
    blockParticipant,
    currentUser,
  } = useApp();
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading pricing or details');

  const pro = professionals.find((p) => p.id === proId);
  if (!pro) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Professional profile not found"
          description="The requested profile does not exist."
          actionLabel="Explore Services"
          onAction={() => navigate('/services')}
        />
      </div>
    );
  }

  const proServices = services.filter((s) => s.professionalId === pro.id && s.isActive);
  const proReviews = reviews.filter((r) => r.professionalId === pro.id && r.consentedForDisplay);

  const handleMessage = () => {
    startConversationWithPro(pro.id);
    navigate('/messages');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <button
        type="button"
        onClick={() => navigate('/services')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Professionals
      </button>

      {/* Profile Header Card */}
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <SafeImage
            src={pro.avatarUrl}
            alt={pro.fullName}
            fallbackText={pro.avatarInitials}
            className="w-24 h-24 rounded-xl object-cover border border-[#E5EAF1] dark:border-slate-700 shrink-0"
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-2xl font-bold text-[#142B4A] dark:text-white">{pro.fullName}</h1>
              <StatusText status={pro.verificationStatus} />
            </div>
            <p className="text-base text-[#64748B] dark:text-slate-300">{pro.profession}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {pro.city}, {pro.state}</span>
              <span aria-hidden="true">·</span>
              <span>{pro.experienceYears} years experience</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1"><Languages className="w-3.5 h-3.5" /> {pro.languages.join(', ')}</span>
              {pro.rating !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#182230] dark:text-white font-medium tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    {pro.rating.toFixed(1)} ({pro.reviewCount} reviews)
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onBookPro(pro.id)}
            className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold transition-colors"
          >
            Book Appointment
          </button>
          <button
            type="button"
            onClick={handleMessage}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182230] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-slate-800"
          >
            <MessageSquare className="w-4 h-4" />
            Message
          </button>
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            aria-label="Report user or service"
            className="p-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#64748B] hover:text-[#DC2626]"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Verification Transparency Notice */}
      <div className="rounded-xl bg-[#F7F9FC] dark:bg-slate-900/70 border border-[#E5EAF1] dark:border-slate-800 p-4 flex items-start gap-3 text-xs text-[#64748B] dark:text-slate-300">
        {pro.verificationStatus === 'Verified' ? (
          <ShieldCheck className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
        ) : (
          <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
        )}
        <div>
          <strong className="text-[#142B4A] dark:text-white">
            What Verification Means:
          </strong>{' '}
          {pro.verificationStatus === 'Verified'
            ? `SEVA reviewed submitted identity & trade documents (${pro.documentsSubmitted.join(', ')}) on ${pro.verifiedDate}. Verification confirms document checks were completed by an administrator; it is not an insurance policy or guarantee of third-party materials.`
            : 'This professional’s documents are still pending administrator review. SEVA does not display a verified status until approval is granted.'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#142B4A] dark:text-white">About & Skills</h2>
            <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">{pro.bio}</p>
            <div className="pt-2">
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-2">Core Skills</p>
              <p className="text-sm text-[#182230] dark:text-slate-200">{pro.skills.join(' · ')}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-1">Service Areas</p>
              <p className="text-sm text-[#182230] dark:text-slate-200">{pro.workingLocations.join(', ')}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#142B4A] dark:text-white">Offered Services</h2>
            {proServices.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Starting consultation rate: {formatINR(pro.startingPrice, language)}. Request a custom quote via booking.
              </p>
            ) : (
              proServices.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">{srv.title}</h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">{srv.description}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono font-semibold text-base text-[#142B4A] dark:text-white tabular-nums">
                      {formatINR(srv.price, language)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onBookPro(pro.id, srv.id)}
                      className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-xs font-semibold"
                    >
                      Book
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#142B4A] dark:text-white">Customer Reviews</h2>
            {proReviews.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-400">No consented public reviews yet.</p>
            ) : (
              proReviews.map((rev) => (
                <div key={rev.id} className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400">
                    <span className="font-semibold text-[#142B4A] dark:text-white">{rev.customerName} · {rev.city}</span>
                    <span className="inline-flex items-center gap-1 text-[#F59E0B] font-semibold">
                      <Star className="w-3.5 h-3.5 fill-current" /> {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-sm text-[#182230] dark:text-slate-200">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#142B4A] dark:text-white">Weekly Availability</h2>
          <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
            <Calendar className="w-4 h-4 text-[#2563EB]" />
            <span>{pro.availabilityDays.join(', ')}</span>
          </div>
          <div className="flex items-start gap-2 text-xs text-[#64748B] dark:text-slate-400">
            <Clock className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
            <span>Slots: {pro.availabilitySlots.join(' · ')}</span>
          </div>
          {currentUser && (
            <button
              type="button"
              onClick={() => blockParticipant(pro.id)}
              className="w-full py-2 px-3 rounded-lg border border-red-200 dark:border-red-900/50 text-xs font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30"
            >
              Block this user
            </button>
          )}
        </aside>
      </div>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report Profile or Service">
        <div className="space-y-4">
          <FormField label="Reason for report" htmlFor="rep-reason">
            <select
              id="rep-reason"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            >
              <option>Misleading pricing or details</option>
              <option>Inappropriate communication</option>
              <option>Suspected fake identity or document</option>
              <option>Safety concern</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="px-4 py-2 text-sm rounded-lg border border-[#E5EAF1] dark:border-slate-700">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setReportOpen(false);
                showToast({ type: 'warning', title: 'Report logged with Trust & Safety' });
              }}
              className="px-4 py-2 text-sm rounded-lg bg-[#DC2626] text-white font-medium"
            >
              Submit Report
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
