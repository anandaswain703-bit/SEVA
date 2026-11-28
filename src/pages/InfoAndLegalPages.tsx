import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { SevaLogo } from '../components/SevaLogo';
import { FormField } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS } from '../data/demoData';

export const AboutPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-8 sm:p-10 space-y-5">
        <SevaLogo variant="horizontal" size="lg" />
        <h1 className="font-display text-3xl font-bold text-[#142B4A] dark:text-white tracking-tight">
          Help. Connect. Grow. — Building Trust in Indian Neighbourhoods
        </h1>
        <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
          SEVA (“One Platform. Every Service. Everyone Connected.”) was designed with two clear principles: first, skilled local professionals deserve fair access to customers with transparent 2% commission; second, neighbours should always have a dedicated, zero-fee space to offer and receive free community assistance.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#E5EAF1] dark:border-slate-800">
          <div>
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">Brand Identity</h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
              Our emblem unites two helping hands, a circular community ring, and a subtle letter S—representing mutual support and technology.
            </p>
          </div>
          <div>
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">Honest Verification</h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
              Professionals are never marked verified automatically. An authorised Verification Manager must review submitted documents first.
            </p>
          </div>
          <div>
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">13 Indian Languages</h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
              Built with Unicode support, regional language switching, and localised INR currency across India.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" onClick={() => navigate('/services')} className="px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold">
            Explore Services
          </button>
          <button type="button" onClick={() => navigate('/community')} className="px-5 py-2.5 rounded-lg bg-[#16A36A] text-white text-sm font-semibold">
            Explore Community Help
          </button>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#142B4A] dark:text-white">Contact SEVA</h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
          Reach out for support, partnership queries, safety escalations, or grievance redressal.
        </p>
        <div className="space-y-3 text-sm text-[#182230] dark:text-slate-200">
          <p className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-[#2563EB]" /> support@seva.example (Preview)</p>
          <p className="flex items-center gap-2.5"><Shield className="w-4 h-4 text-[#16A36A]" /> Grievance Officer: grievance@seva.example</p>
          <p className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-[#2563EB]" /> +91 80 0000 0000 (Preview Helpline)</p>
          <p className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-[#16A36A]" /> Bengaluru & Bhubaneswar Operations</p>
        </div>
      </div>

      <div className="lg:col-span-7 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8">
        {sent ? (
          <div className="flex items-center gap-3 text-sm font-medium text-[#16A36A]">
            <CheckCircle2 className="w-5 h-5" />
            <span>Your message has been logged in preview mode. Our support desk will respond shortly.</span>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || !email.includes('@') || !message.trim()) return;
              setSent(true);
              showToast({ type: 'success', title: 'Support message submitted (Preview)' });
            }}
            className="space-y-4"
          >
            <FormField label="Your Name" htmlFor="ct-name" required>
              <input id="ct-name" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
            </FormField>
            <FormField label="Email" htmlFor="ct-email" required>
              <input id="ct-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
            </FormField>
            <FormField label="Message" htmlFor="ct-msg" required>
              <textarea id="ct-msg" rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm" />
            </FormField>
            <button type="submit" className="px-6 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold">
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const HelpCentrePage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#142B4A] dark:text-white">SEVA Help Centre</h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">Guides for customers, verified professionals, and community volunteers.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { title: 'Booking & Payments', desc: 'How slot availability works, UPI/Card gateway previews, and transparent 2% fee breakdown.', path: '/faq' },
          { title: 'Community Help Safety', desc: 'Best practices for free neighbourhood assistance, volunteering, and abuse reporting.', path: '/community-guidelines' },
          { title: 'Refunds & Cancellations', desc: 'Clear timelines for customer cancellations, professional no-shows, and disputes.', path: '/refund-policy' },
        ].map((card) => (
          <button
            key={card.title}
            type="button"
            onClick={() => navigate(card.path)}
            className="text-left rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 hover:border-[#2563EB]/50 transition-colors"
          >
            <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">{card.title}</h2>
            <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1.5">{card.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
    <h1 className="font-display text-3xl font-bold text-[#142B4A] dark:text-white">Frequently Asked Questions</h1>
    <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800 rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800">
      {FAQ_ITEMS.map((item) => (
        <div key={item.q} className="p-6 space-y-2">
          <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">{item.q}</h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">{item.a}</p>
        </div>
      ))}
    </div>
  </div>
);

export const PolicyDocumentPage: React.FC<{
  kind: 'privacy' | 'terms' | 'refund' | 'cancellation' | 'guidelines';
}> = ({ kind }) => {
  const docs = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'November 2026',
      sections: [
        { h: '1. Data Collection & Minimisation', p: 'SEVA collects only essential account, booking, and location details required to connect customers with local professionals and community volunteers.' },
        { h: '2. Payment Credential Safety', p: 'SEVA never stores raw credit/debit card numbers, CVVs, or UPI PINs. Regulated payment gateways process all sensitive instruments.' },
        { h: '3. Contact Masking & User Controls', p: 'You may block unwanted contacts, report abuse, or update language and privacy settings anytime from your dashboard.' },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      updated: 'November 2026',
      sections: [
        { h: '1. Platform Role', p: 'SEVA connects customers with independent local professionals and facilitates non-commercial community assistance.' },
        { h: '2. Verification Disclosure', p: 'Admin Verified indicates that submitted identity/trade documents passed admin review; it does not constitute an unlimited warranty on third-party materials.' },
        { h: '3. Commission & Pricing', p: 'Eligible paid bookings carry a 2% platform commission (configurable by governance). Free Community Help never incurs platform commission.' },
      ],
    },
    refund: {
      title: 'Refund Policy',
      updated: 'November 2026',
      sections: [
        { h: '1. Cancelled or Rejected Bookings', p: 'If a professional rejects a booking or a customer cancels within the eligible window, pre-authorized gateway payments are scheduled for full refund.' },
        { h: '2. Disputed Services', p: 'Customers can raise a dispute from Booking Details. Support Managers review chat logs and completion evidence before releasing settlement.' },
      ],
    },
    cancellation: {
      title: 'Cancellation Policy',
      updated: 'November 2026',
      sections: [
        { h: '1. Customer Cancellations', p: 'Bookings can be cancelled freely while in Pending status or at least 4 hours before the scheduled time slot.' },
        { h: '2. Professional Cancellations', p: 'Repeated last-minute cancellations by professionals may trigger temporary listing review to protect customer reliability.' },
      ],
    },
    guidelines: {
      title: 'Community, Professional & Safety Guidelines',
      updated: 'November 2026',
      sections: [
        { h: '1. Community Guidelines', p: 'Free Community Help is strictly for mutual neighbourly support. Commercial ads, spam, or fee solicitation in Community Help will be removed.' },
        { h: '2. Professional Guidelines', p: 'Professionals must honour confirmed time slots, quote transparent charges upfront, and keep workspaces safe and respectful.' },
        { h: '3. Safety & Grievance Contact', p: 'Meet in well-lit or verified locations, confirm booking reference IDs before entry, and report abuse immediately via grievance@seva.example.' },
      ],
    },
  };

  const doc = docs[kind];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <article className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-10 space-y-6">
        <header className="pb-4 border-b border-[#E5EAF1] dark:border-slate-800">
          <p className="text-xs text-[#64748B]">SEVA Governance Document · Last updated {doc.updated}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white mt-1">
            {doc.title}
          </h1>
        </header>
        <div className="space-y-6">
          {doc.sections.map((s) => (
            <section key={s.h} className="space-y-1.5">
              <h2 className="font-display font-semibold text-base text-[#142B4A] dark:text-white">{s.h}</h2>
              <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">{s.p}</p>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
};
