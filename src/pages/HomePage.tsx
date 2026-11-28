import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Globe,
  HandHeart,
  Lock,
  ReceiptIndianRupee,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { CategoryCard, ProfessionalCard, SearchBar } from '../components/cards/ServiceCards';
import { DemoNoticeBar, EmptyState, SafeImage, StatusText } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { COMMUNITY_IMAGE, FAQ_ITEMS, HERO_IMAGE } from '../data/demoData';
import { formatLocalizedDate } from '../i18n/translations';

export const HomePage: React.FC<{
  onQuickBookPro: (proId: string) => void;
  onSearchNavigate: (query: string, location: string) => void;
}> = ({ onQuickBookPro, onSearchNavigate }) => {
  const { t, navigate, categories, professionals, communityRequests, reviews, language, showToast } = useApp();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  // Only show verified professionals in Featured section (never show unverified pros as verified)
  const featuredPros = professionals.filter((p) => p.verificationStatus === 'Verified').slice(0, 3);
  const consentedReviews = reviews.filter((r) => r.consentedForDisplay).slice(0, 3);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim());
    if (!valid) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterDone(true);
    setNewsletterEmail('');
    showToast({ type: 'success', title: 'Subscribed to SEVA updates (Preview)' });
  };

  return (
    <div className="space-y-16 sm:space-y-20 pb-12">
      {/* Hero Section */}
      <section className="bg-white dark:bg-[#0B111E] border-b border-[#E5EAF1] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 lg:pt-12 lg:pb-16 space-y-8">
          <DemoNoticeBar compact />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Copy & Primary CTAs */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-4">
                <p className="text-sm font-medium text-[#16A36A] dark:text-emerald-400">
                  Help. Connect. Grow. · India’s Local Services & Community Platform
                </p>
                <h1 className="font-display font-bold text-[#142B4A] dark:text-white tracking-tight leading-[1.12] text-[clamp(2rem,4vw,3.35rem)] [text-wrap:balance]">
                  {t.heroHeadline}
                </h1>
                <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-300 max-w-2xl leading-relaxed">
                  {t.heroSubheading}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/services')}
                  className="px-5 py-3 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {t.ctaFindServices}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/become-professional')}
                  className="px-5 py-3 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-[#111827] hover:bg-[#F7F9FC] dark:hover:bg-slate-800 text-[#142B4A] dark:text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {t.ctaBecomePro}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="px-5 py-3 rounded-lg bg-[#16A36A]/10 hover:bg-[#16A36A]/20 text-[#16A36A] dark:text-emerald-400 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {t.ctaCommunityHelp}
                </button>
              </div>
            </div>

            {/* Right Visual */}
            <div className="lg:col-span-5">
              <div className="h-full min-h-[260px] rounded-xl overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F7F9FC] dark:bg-slate-900">
                <SafeImage
                  src={HERO_IMAGE}
                  alt="Indian electrician and neighbours connecting outside a contemporary home courtyard"
                  fallbackText="SEVA Community & Local Services"
                  className="w-full h-full lg:h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Prominent Search Bar */}
          <div className="pt-2">
            <SearchBar onSearch={(q, loc) => onSearchNavigate(q, loc)} />
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
              {t.popularCategoriesTitle}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
              Browse 15 everyday home, technical, creative, and learning categories across Indian cities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>{t.exploreAll}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              onClick={() => navigate(`/categories/${cat.slug}`)}
            />
          ))}
        </div>
      </section>

      {/* How SEVA Works */}
      <section className="bg-white dark:bg-[#111827] border-y border-[#E5EAF1] dark:border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
              {t.howItWorksTitle}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1.5">
              Clear steps from discovery to completion—with upfront pricing and double-booking protection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">Step 01</span>
              <h3 className="font-display text-lg font-semibold text-[#142B4A] dark:text-white">
                {t.step1Title}
              </h3>
              <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                Search by trade, city, or locality. Filter by admin-verified status, languages spoken, experience, and transparent starting rates.
              </p>
            </div>
            <div className="space-y-2.5">
              <span className="font-mono text-xs font-semibold text-[#2563EB]">Step 02</span>
              <h3 className="font-display text-lg font-semibold text-[#142B4A] dark:text-white">
                {t.step2Title}
              </h3>
              <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                Review the professional’s documented skills, genuine customer reviews, and open time slots, or message them directly before booking.
              </p>
            </div>
            <div className="space-y-2.5">
              <span className="font-mono text-xs font-semibold text-[#16A36A]">Step 03</span>
              <h3 className="font-display text-lg font-semibold text-[#142B4A] dark:text-white">
                {t.step3Title}
              </h3>
              <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                Confirm your slot with itemized 2% SEVA commission visibility and pay via UPI, Card, or Net Banking once gateway settlement is active.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Community Help Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[260px]">
            <SafeImage
              src={COMMUNITY_IMAGE}
              alt="Indian community volunteers helping an elderly neighbour in a residential courtyard"
              fallbackText="Small Help. Big Difference."
              className="w-full h-full lg:h-full object-cover"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-6 bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-6 sm:p-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#16A36A] dark:text-emerald-400">
                {t.freeCommunityLabel} · 0% Commission Always
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
                {t.communityHeadline}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
                Not every need is commercial. Request or offer free neighbourly help—from senior medicine pickups and donated textbooks to local civic clean-up drives. Strictly separated from paid bookings.
              </p>
            </div>

            <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800 border-t border-[#E5EAF1] dark:border-slate-800">
              {communityRequests.slice(0, 3).map((req) => (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => navigate(`/community/${req.id}`)}
                  className="w-full text-left py-3.5 flex items-center justify-between gap-4 hover:bg-[#F7F9FC] dark:hover:bg-slate-800/50 px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {req.type} · {req.city} · {formatLocalizedDate(req.preferredDate, language)}
                    </p>
                    <p className="font-medium text-sm text-[#142B4A] dark:text-white truncate mt-0.5">
                      {req.title}
                    </p>
                  </div>
                  <StatusText status={req.status} />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/community')}
                className="px-4 py-2.5 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold transition-colors"
              >
                Browse Community Help
              </button>
              <button
                type="button"
                onClick={() => navigate('/community/new')}
                className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#142B4A] dark:text-white hover:bg-[#F7F9FC] dark:hover:bg-slate-800 text-sm font-semibold transition-colors"
              >
                Request or Offer Free Help
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Professionals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
              {t.featuredProsTitle}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
              Only admin-verified professionals are featured here. Pending applicants appear without verification badges.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Browse all professionals</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {featuredPros.length === 0 ? (
          <EmptyState
            title="No verified professionals listed yet"
            description="Professionals who register and complete admin verification will appear here."
            actionLabel="Become a Professional"
            onAction={() => navigate('/pro/register')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPros.map((pro) => (
              <ProfessionalCard
                key={pro.id}
                professional={pro}
                onViewProfile={() => navigate(`/professionals/${pro.id}`)}
                onBookNow={() => onQuickBookPro(pro.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose SEVA */}
      <section className="bg-white dark:bg-[#111827] border-y border-[#E5EAF1] dark:border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
            {t.whyChooseTitle}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {[
              { icon: ShieldCheck, title: 'Admin-Reviewed Verification', desc: 'Professionals undergo manual KYC and trade document review before receiving an Admin Verified label.' },
              { icon: CheckCircle2, title: 'Conflict-Free Slot Booking', desc: 'Real-time slot validation prevents double bookings and keeps confirmations organized.' },
              { icon: HandHeart, title: 'Dedicated Community Aid', desc: 'Free local volunteering and help requests remain 100% free with zero platform commission.' },
              { icon: ReceiptIndianRupee, title: 'Transparent 2% Fee', desc: 'Paid bookings show base charge, 2% SEVA commission, gateway charges, and taxes clearly upfront.' },
              { icon: Lock, title: 'Privacy & Safety First', desc: 'Report or block controls, clear verification scope disclosures, and no stored card or UPI PINs.' },
              { icon: Globe, title: '13 Indian Languages', desc: 'Accessible interface across English, Hindi, Odia, Bengali, Marathi, Tamil, Telugu, and more.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#F7F9FC] dark:bg-slate-800 text-[#2563EB] dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">{item.title}</h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Become a Professional Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-xl bg-[#142B4A] text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300">
              <Users className="w-4 h-4" />
              <span>Keep 98% of your service fee · Transparent payouts</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {t.becomeProHeadline}
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              List your services, manage weekly availability, accept bookings without middlemen, and build a verified local reputation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/pro/register')}
              className="px-6 py-3 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {t.joinSevaButton}
            </button>
            <button
              type="button"
              onClick={() => navigate('/become-professional')}
              className="px-5 py-3 rounded-lg border border-white/25 text-white hover:bg-white/10 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Learn How Verification Works
            </button>
          </div>
        </div>
      </section>

      {/* Consented Feedback */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
            Consented Customer Feedback
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
            SEVA only displays reviews where customers have explicitly consented for public display.
          </p>
        </div>

        {consentedReviews.length === 0 ? (
          <EmptyState
            title="No public reviews published yet"
            description="Verified customer reviews with explicit public display consent will appear here after completed bookings."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {consentedReviews.map((rev) => (
              <blockquote
                key={rev.id}
                className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-[#182230] dark:text-slate-200 leading-relaxed">“{rev.comment}”</p>
                <footer className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
                  <span className="font-semibold text-[#142B4A] dark:text-white">{rev.customerName}</span> · {rev.city} · Booked {rev.professionalName}
                </footer>
              </blockquote>
            ))}
          </div>
        )}
      </section>

      {/* FAQ + Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#142B4A] dark:text-white tracking-tight">
              {t.faqTitle}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/faq')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View all FAQs
            </button>
          </div>
          <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800 rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-[#111827]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[#142B4A] dark:text-white hover:bg-[#F7F9FC] dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <p className="px-5 pb-4 text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#142B4A] dark:text-white tracking-tight">
            {t.newsletterTitle}
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-400">
            Receive city launch updates, safety tips, and seasonal community drives—no spam.
          </p>
          {newsletterDone ? (
            <div className="rounded-lg bg-[#16A36A]/10 text-[#16A36A] dark:text-emerald-400 p-4 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>You are subscribed to SEVA community updates (Preview).</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="space-y-3" noValidate>
              <div>
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white focus:outline-none focus:border-[#2563EB]"
                />
                {newsletterError && <p className="text-xs text-[#DC2626] mt-1">{newsletterError}</p>}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold transition-colors"
              >
                {t.subscribeButton}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
