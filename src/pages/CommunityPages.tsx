import React, { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Flag, HandHeart, MapPin, Plus, Users } from 'lucide-react';
import { DemoNoticeBar, EmptyState, FormField, Modal, StatusText } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { INDIAN_STATES_CITIES } from '../data/demoData';
import { formatLocalizedDate } from '../i18n/translations';
import { CommunityHelpRequest } from '../types';

export const CommunityHelpPage: React.FC = () => {
  const { communityRequests, navigate, language, showToast } = useApp();
  const [filterType, setFilterType] = useState<'all' | CommunityHelpRequest['type']>('all');
  const [cityFilter, setCityFilter] = useState('');
  const [volunteerOpen, setVolunteerOpen] = useState(false);
  const [volName, setVolName] = useState('');
  const [volCity, setVolCity] = useState('Bengaluru');
  const [volSkills, setVolSkills] = useState('');

  const filtered = useMemo(() => {
    return communityRequests.filter((r) => {
      if (filterType !== 'all' && r.type !== filterType) return false;
      if (cityFilter.trim() && !`${r.city} ${r.locality}`.toLowerCase().includes(cityFilter.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [communityRequests, filterType, cityFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <DemoNoticeBar compact />

      <div className="rounded-xl bg-[#16A36A]/10 border border-[#16A36A]/25 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#16A36A] dark:text-emerald-400">
            Free Community Assistance · 0% Platform Fee · Strictly Non-Commercial
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
            Small Help. Big Difference.
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            Connect with local neighbours for free assistance—elder errands, donated books, civic drives, and digital literacy support. SEVA never charges fees or commissions on genuine community help.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/community/new')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Request or Offer Free Help
          </button>
          <button
            type="button"
            onClick={() => setVolunteerOpen(true)}
            className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm font-medium text-[#142B4A] dark:text-white"
          >
            Register as Volunteer
          </button>
        </div>
      </div>

      {/* Filter Segmented Bar + City Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800">
          {(['all', 'Request Free Help', 'Offer Free Help', 'Community Announcement'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                filterType === tab
                  ? 'bg-[#16A36A] text-white'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
              }`}
            >
              {tab === 'all' ? 'All Posts' : tab}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          placeholder="Filter by city or locality..."
          aria-label="Filter community posts by city or locality"
          className="px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-[#111827] text-sm text-[#182230] dark:text-white w-full md:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No community posts match this filter"
          description="Try clearing the city filter or create a new free community help post."
          actionLabel="Create Free Help Post"
          onAction={() => navigate('/community/new')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((req) => (
            <article
              key={req.id}
              className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
                  <span className="font-semibold text-[#16A36A] dark:text-emerald-400">
                    {req.type} · Free (₹0)
                  </span>
                  <StatusText status={req.status} />
                </div>
                <h2 className="font-display font-semibold text-lg text-[#142B4A] dark:text-white">
                  {req.title}
                </h2>
                <p className="text-sm text-[#64748B] dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {req.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-3 text-xs text-[#64748B] dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {req.locality}, {req.city}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {req.volunteersCount} volunteers</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatLocalizedDate(req.preferredDate, language)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/community/${req.id}`)}
                  className="px-3.5 py-2 rounded-lg bg-[#142B4A] dark:bg-[#2563EB] text-white text-xs font-medium whitespace-nowrap shrink-0"
                >
                  View Post
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={volunteerOpen} onClose={() => setVolunteerOpen(false)} title="Volunteer Registration (Community Help)">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!volName.trim()) return;
            setVolunteerOpen(false);
            showToast({
              type: 'success',
              title: 'Volunteer profile noted (Preview)',
              description: `Thank you, ${volName}! You can now respond to free help posts in ${volCity}.`,
            });
          }}
          className="space-y-4"
        >
          <FormField label="Full Name" htmlFor="vol-name" required>
            <input
              id="vol-name"
              required
              value={volName}
              onChange={(e) => setVolName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>
          <FormField label="City" htmlFor="vol-city" required>
            <input
              id="vol-city"
              required
              value={volCity}
              onChange={(e) => setVolCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>
          <FormField label="How would you like to help?" htmlFor="vol-skills">
            <textarea
              id="vol-skills"
              rows={2}
              value={volSkills}
              onChange={(e) => setVolSkills(e.target.value)}
              placeholder="e.g., Senior grocery runs, teaching school kids, book sorting..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setVolunteerOpen(false)} className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#16A36A] text-white text-sm font-semibold">
              Register Volunteer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export const CreateCommunityRequestPage: React.FC = () => {
  const { createCommunityRequest, navigate } = useApp();
  const [type, setType] = useState<CommunityHelpRequest['type']>('Request Free Help');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Elder Support');
  const [state, setState] = useState('Karnataka');
  const [city, setCity] = useState('Bengaluru');
  const [locality, setLocality] = useState('');
  const [preferredDate, setPreferredDate] = useState('2026-12-04');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !locality.trim()) {
      setError('Please complete title, description, and locality.');
      return;
    }
    const created = createCommunityRequest({
      type,
      title: title.trim(),
      description: description.trim(),
      category,
      city,
      state,
      locality: locality.trim(),
      preferredDate,
    });
    navigate(`/community/${created.id}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('/community')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Community Help
      </button>

      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div>
          <p className="text-xs font-semibold text-[#16A36A]">100% Free · 0% Commission</p>
          <h1 className="font-display text-2xl font-bold text-[#142B4A] dark:text-white mt-1">
            Create Community Help Post
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
            Do not use Community Help for paid commercial promotions—those belong in Professional Services.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Post Type" htmlFor="ch-type" required>
            <select
              id="ch-type"
              value={type}
              onChange={(e) => setType(e.target.value as CommunityHelpRequest['type'])}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            >
              <option value="Request Free Help">Request Free Help</option>
              <option value="Offer Free Help">Offer Free Help</option>
              <option value="Community Announcement">Community Announcement</option>
            </select>
          </FormField>

          <FormField label="Title" htmlFor="ch-title" required>
            <input
              id="ch-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Need help carrying groceries for senior citizen"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <FormField label="Details" htmlFor="ch-desc" required>
            <textarea
              id="ch-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe how neighbours can help safely..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Category" htmlFor="ch-cat">
              <select
                id="ch-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                <option>Elder Support</option>
                <option>Education & Books</option>
                <option>Digital Literacy</option>
                <option>Environment</option>
                <option>Emergency Assistance</option>
              </select>
            </FormField>
            <FormField label="Preferred Date" htmlFor="ch-date">
              <input
                id="ch-date"
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="State" htmlFor="ch-state">
              <select
                id="ch-state"
                value={state}
                onChange={(e) => {
                  const st = e.target.value;
                  setState(st);
                  setCity(INDIAN_STATES_CITIES[st]?.[0] || '');
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                {Object.keys(INDIAN_STATES_CITIES).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </FormField>
            <FormField label="City" htmlFor="ch-city">
              <select
                id="ch-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                {(INDIAN_STATES_CITIES[state] || [city]).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Locality / Area" htmlFor="ch-loc" required>
              <input
                id="ch-loc"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g., Indiranagar"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              />
            </FormField>
          </div>

          {error && <p className="text-xs text-[#DC2626]">{error}</p>}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => navigate('/community')} className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold">
              Publish Free Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const CommunityRequestDetailsPage: React.FC<{ reqId: string }> = ({ reqId }) => {
  const { communityRequests, volunteerForCommunityRequest, reportCommunityRequest, navigate, language } = useApp();
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Commercial solicitation in free help');

  const req = communityRequests.find((r) => r.id === reqId);
  if (!req) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title="Help request not found"
          description="This community post may have closed or been removed."
          actionLabel="Back to Community Help"
          onAction={() => navigate('/community')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button
        type="button"
        onClick={() => navigate('/community')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Community Help
      </button>

      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <span className="font-semibold text-[#16A36A]">{req.type} · Free Assistance (₹0) · {req.id}</span>
          <StatusText status={req.status} />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-[#142B4A] dark:text-white">{req.title}</h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">{req.description}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E5EAF1] dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
          <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#2563EB]" /> {req.locality}, {req.city}</div>
          <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-[#16A36A]" /> Target: {formatLocalizedDate(req.preferredDate, language)}</div>
          <div className="flex items-center gap-2"><Users className="w-4 h-4 text-[#2563EB]" /> {req.volunteersCount} volunteer(s)</div>
        </div>

        <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#64748B] dark:text-slate-400">
            Posted by <strong className="text-[#142B4A] dark:text-white">{req.postedBy}</strong> on {formatLocalizedDate(req.postedAt, language)}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => volunteerForCommunityRequest(req.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold"
            >
              <HandHeart className="w-4 h-4" />
              Offer Free Help
            </button>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#64748B] hover:text-[#DC2626]"
            >
              <Flag className="w-3.5 h-3.5" />
              Report Abuse
            </button>
          </div>
        </div>
      </div>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report Community Post">
        <div className="space-y-4">
          <FormField label="Reason" htmlFor="ch-rep">
            <select
              id="ch-rep"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            >
              <option>Commercial solicitation in free help</option>
              <option>Spam or duplicate post</option>
              <option>Unsafe or abusive content</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReportOpen(false)} className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                reportCommunityRequest(req.id, reportReason);
                setReportOpen(false);
              }}
              className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-sm font-medium"
            >
              Submit Report
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
