import React from 'react';
import { Mail, MapPin, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SevaLogo } from '../SevaLogo';

export const Footer: React.FC = () => {
  const { navigate } = useApp();

  const linkClass =
    'text-sm text-[#64748B] dark:text-slate-400 hover:text-[#142B4A] dark:hover:text-white transition-colors text-left';

  return (
    <footer className="bg-white dark:bg-[#0B111E] border-t border-[#E5EAF1] dark:border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <SevaLogo variant="horizontal" size="md" />
            <p className="text-sm text-[#64748B] dark:text-slate-400 max-w-sm leading-relaxed">
              Help. Connect. Grow. India’s trusted community and local services platform connecting neighbours for free mutual aid and verified local professionals at transparent rates.
            </p>
            <div className="text-xs text-[#64748B] dark:text-slate-400 space-y-1.5 pt-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>Bengaluru · Bhubaneswar · Pune · Chennai · Kolkata · Hyderabad</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#16A36A] shrink-0" />
                <span>Grievance Officer: grievance@seva.example (Preview Contact)</span>
              </p>
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#142B4A] dark:text-white">Platform</h3>
            <ul className="space-y-2.5 flex flex-col items-start">
              <li><button type="button" onClick={() => navigate('/about')} className={linkClass}>About SEVA</button></li>
              <li><button type="button" onClick={() => navigate('/services')} className={linkClass}>Explore Services</button></li>
              <li><button type="button" onClick={() => navigate('/community')} className={linkClass}>Community Help</button></li>
              <li><button type="button" onClick={() => navigate('/become-professional')} className={linkClass}>Become a Professional</button></li>
              <li><button type="button" onClick={() => navigate('/contact')} className={linkClass}>Contact Us</button></li>
            </ul>
          </div>

          {/* Support & Guidelines */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#142B4A] dark:text-white">Trust & Support</h3>
            <ul className="space-y-2.5 flex flex-col items-start">
              <li><button type="button" onClick={() => navigate('/help')} className={linkClass}>Help Centre</button></li>
              <li><button type="button" onClick={() => navigate('/faq')} className={linkClass}>FAQ</button></li>
              <li><button type="button" onClick={() => navigate('/community-guidelines')} className={linkClass}>Community Guidelines</button></li>
              <li><button type="button" onClick={() => navigate('/community-guidelines')} className={linkClass}>Professional & Safety Guidelines</button></li>
              <li><button type="button" onClick={() => navigate('/admin/login')} className={linkClass}>Admin Portal</button></li>
            </ul>
          </div>

          {/* Legal & Policies */}
          <div className="space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#142B4A] dark:text-white">Policies</h3>
            <ul className="space-y-2.5 flex flex-col items-start">
              <li><button type="button" onClick={() => navigate('/privacy')} className={linkClass}>Privacy Policy</button></li>
              <li><button type="button" onClick={() => navigate('/terms')} className={linkClass}>Terms & Conditions</button></li>
              <li><button type="button" onClick={() => navigate('/refund-policy')} className={linkClass}>Refund Policy</button></li>
              <li><button type="button" onClick={() => navigate('/cancellation-policy')} className={linkClass}>Cancellation Policy</button></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#64748B] dark:text-slate-400">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#16A36A] shrink-0" />
            <span>© {new Date().getFullYear()} SEVA Community & Services Platform. All rights reserved.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => navigate('/404')} className="hover:text-[#2563EB]">System 404</button>
            <button type="button" onClick={() => navigate('/403')} className="hover:text-[#2563EB]">403</button>
            <button type="button" onClick={() => navigate('/500')} className="hover:text-[#2563EB]">500</button>
            <button type="button" onClick={() => navigate('/maintenance')} className="hover:text-[#2563EB]">Maintenance</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
