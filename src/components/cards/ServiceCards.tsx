import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Camera,
  Droplets,
  Film,
  Hammer,
  Heart,
  Laptop,
  MapPin,
  Package,
  Paintbrush,
  Palette,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Wind,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatLocalizedDate } from '../../i18n/translations';
import { Booking, ProfessionalProfile, ServiceCategory } from '../../types';
import { SafeImage, StatusText } from '../ui/CommonUI';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap,
  Droplets,
  Hammer,
  Sparkles,
  Wind,
  Paintbrush,
  Laptop,
  BookOpen,
  Camera,
  Film,
  Palette,
  Package,
  Sprout,
  Scissors,
  Briefcase,
};

export const CategoryIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-5 h-5' }) => {
  const Icon = ICON_MAP[name] || Briefcase;
  return <Icon className={className} aria-hidden="true" />;
};

export const SearchBar: React.FC<{
  initialQuery?: string;
  initialLocation?: string;
  onSearch: (query: string, location: string) => void;
}> = ({ initialQuery = '', initialLocation = '', onSearch }) => {
  const { t, recentSearches, addRecentSearch } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);
  const [focused, setFocused] = useState(false);

  const suggestions = ['Electrician', 'Plumber', 'Home Cleaning', 'AC Repair', 'Tutoring', 'Carpenter'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) addRecentSearch(query.trim());
    onSearch(query.trim(), location.trim());
    setFocused(false);
  };

  return (
    <div className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col md:flex-row items-stretch md:items-center gap-2 p-2 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-700 shadow-sm"
      >
        <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
          <Search className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchServicePlaceholder}
            aria-label={t.searchServicePlaceholder}
            className="w-full bg-transparent text-sm text-[#182230] dark:text-white placeholder:text-[#64748B] focus:outline-none"
          />
        </div>
        <div className="hidden md:block w-px h-7 bg-[#E5EAF1] dark:bg-slate-700" />
        <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
          <MapPin className="w-4 h-4 text-[#16A36A] shrink-0" aria-hidden="true" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t.searchLocationPlaceholder}
            aria-label={t.searchLocationPlaceholder}
            className="w-full bg-transparent text-sm text-[#182230] dark:text-white placeholder:text-[#64748B] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          {t.searchButton}
        </button>
      </form>

      {focused && (
        <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-700 shadow-lg p-3 z-30">
          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400 mb-2">Popular & Recent Searches</p>
          <div className="flex flex-wrap gap-2">
            {[...new Set([...recentSearches, ...suggestions])].slice(0, 7).map((item) => (
              <button
                key={item}
                type="button"
                onMouseDown={() => {
                  setQuery(item);
                  onSearch(item, location);
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#F7F9FC] dark:bg-slate-800 text-[#182230] dark:text-slate-200 hover:bg-[#2563EB]/10 hover:text-[#2563EB] transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const CategoryCard: React.FC<{
  category: ServiceCategory;
  onClick: () => void;
}> = ({ category, onClick }) => {
  const { language } = useApp();
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 hover:border-[#2563EB]/50 dark:hover:border-blue-500/50 transition-all duration-150 flex flex-col justify-between gap-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#F7F9FC] dark:bg-slate-800 text-[#2563EB] dark:text-blue-400 flex items-center justify-center group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
          <CategoryIcon name={category.iconName} className="w-5 h-5" />
        </div>
        <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-slate-400">
          From {formatINR(category.sampleStartingPrice, language)}
        </span>
      </div>
      <div>
        <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
          {category.name}
        </h3>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
          {category.description}
        </p>
      </div>
    </button>
  );
};

export const ProfessionalCard: React.FC<{
  professional: ProfessionalProfile;
  onViewProfile: () => void;
  onBookNow: () => void;
}> = ({ professional, onViewProfile, onBookNow }) => {
  const { t, language, currentUser, toggleSaveProfessional } = useApp();
  const isSaved = currentUser?.savedProfessionalIds.includes(professional.id);

  return (
    <article className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-[#2563EB]/40 transition-colors">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <SafeImage
              src={professional.avatarUrl}
              alt={`${professional.fullName}, ${professional.profession}`}
              fallbackText={professional.avatarInitials}
              className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#E5EAF1] dark:border-slate-700"
            />
            <div className="min-w-0">
              <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white truncate">
                {professional.fullName}
              </h3>
              <p className="text-sm text-[#64748B] dark:text-slate-400 truncate">{professional.profession}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleSaveProfessional(professional.id)}
            aria-label={isSaved ? 'Remove from saved professionals' : 'Save professional'}
            className={`p-2 rounded-lg border transition-colors shrink-0 ${
              isSaved
                ? 'border-[#DC2626]/30 text-[#DC2626] bg-red-50/50 dark:bg-red-950/30'
                : 'border-[#E5EAF1] dark:border-slate-700 text-[#64748B] hover:text-[#182230] dark:hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Unboxed clean metadata line (no pill sandwich) */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
          {professional.verificationStatus === 'Verified' ? (
            <span className="inline-flex items-center gap-1 font-medium text-[#16A36A] dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {t.verifiedLabel}
            </span>
          ) : (
            <StatusText status={professional.verificationStatus} />
          )}
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
            {professional.city}, {professional.state}
          </span>
          {professional.rating !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#182230] dark:text-slate-200 font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" aria-hidden="true" />
                {professional.rating.toFixed(1)} ({professional.reviewCount})
              </span>
            </>
          )}
        </div>

        <p className="text-sm text-[#64748B] dark:text-slate-300 line-clamp-2 leading-relaxed">
          {professional.bio}
        </p>
      </div>

      <div className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-3">
        <div>
          <span className="block text-xs text-[#64748B] dark:text-slate-400">Starting at</span>
          <span className="font-mono font-semibold text-base text-[#142B4A] dark:text-white tabular-nums">
            {formatINR(professional.startingPrice, language)}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onViewProfile}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t.viewProfile}
          </button>
          <button
            type="button"
            onClick={onBookNow}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white transition-colors whitespace-nowrap"
          >
            {t.bookNow}
          </button>
        </div>
      </div>
    </article>
  );
};

export const BookingCard: React.FC<{
  booking: Booking;
  onOpen: () => void;
}> = ({ booking, onOpen }) => {
  const { language } = useApp();
  return (
    <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <span className="font-mono font-medium text-[#142B4A] dark:text-slate-200 tabular-nums">{booking.id}</span>
          <span aria-hidden="true">·</span>
          <StatusText status={booking.status} />
          <span aria-hidden="true">·</span>
          <span>{formatLocalizedDate(booking.date, language)} at {booking.timeSlot}</span>
        </div>
        <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white truncate">
          {booking.serviceTitle}
        </h3>
        <p className="text-sm text-[#64748B] dark:text-slate-400 truncate">
          {booking.professionalName} · {booking.location}
        </p>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E5EAF1] dark:border-slate-800">
        <div className="text-left sm:text-right">
          <p className="text-xs text-[#64748B] dark:text-slate-400">{booking.paymentMethod}</p>
          <p className="font-mono font-semibold text-base text-[#142B4A] dark:text-white tabular-nums">
            {formatINR(booking.totalAmount, language)}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpen}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export const ProfileCard: React.FC<{
  name: string;
  subtitle: string;
  initials: string;
  avatarUrl?: string;
  meta: string;
  action?: React.ReactNode;
}> = ({ name, subtitle, initials, avatarUrl, meta, action }) => (
  <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-5 flex items-center justify-between gap-4">
    <div className="flex items-center gap-3.5 min-w-0">
      <SafeImage
        src={avatarUrl}
        alt={name}
        fallbackText={initials}
        className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#E5EAF1] dark:border-slate-700"
      />
      <div className="min-w-0">
        <h3 className="font-display font-semibold text-base text-[#142B4A] dark:text-white truncate">{name}</h3>
        <p className="text-sm text-[#64748B] dark:text-slate-400 truncate">{subtitle}</p>
        <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5 truncate">{meta}</p>
      </div>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const NotificationPanel: React.FC<{ maxItems?: number }> = ({ maxItems }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead, navigate } = useApp();
  const list = maxItems ? notifications.slice(0, maxItems) : notifications;

  return (
    <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 divide-y divide-[#E5EAF1] dark:divide-slate-800">
      <div className="px-5 py-3.5 flex items-center justify-between">
        <h3 className="font-display font-semibold text-sm text-[#142B4A] dark:text-white">
          Notifications
        </h3>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="text-xs font-medium text-[#2563EB] hover:underline"
        >
          Mark all read
        </button>
      </div>
      {list.length === 0 ? (
        <p className="p-6 text-sm text-[#64748B] dark:text-slate-400 text-center">No notifications right now.</p>
      ) : (
        list.map((n) => (
          <div
            key={n.id}
            className={`px-5 py-4 flex items-start justify-between gap-4 ${
              !n.read ? 'bg-[#F7F9FC] dark:bg-slate-900/60' : ''
            }`}
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                <span className="font-medium text-[#2563EB] dark:text-blue-400">{n.type}</span>
                <span aria-hidden="true">·</span>
                <span>{n.timestamp}</span>
                {!n.read && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#16A36A]">Unread</span>
                  </>
                )}
              </div>
              <p className="font-medium text-sm text-[#182230] dark:text-white">{n.title}</p>
              <p className="text-xs text-[#64748B] dark:text-slate-400">{n.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="text-xs text-[#64748B] hover:text-[#182230] dark:hover:text-white px-2 py-1"
                >
                  Mark read
                </button>
              )}
              {n.targetPath && (
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    navigate(n.targetPath!);
                  }}
                  className="text-xs font-medium text-[#2563EB] hover:underline px-2 py-1"
                >
                  Open
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
