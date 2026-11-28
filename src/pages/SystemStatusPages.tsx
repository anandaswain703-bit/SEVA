import React from 'react';
import { AlertTriangle, Lock, ServerCrash, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SystemErrorPage: React.FC<{
  code: '404' | '403' | '500' | 'maintenance';
}> = ({ code }) => {
  const { navigate } = useApp();

  const meta = {
    '404': {
      icon: AlertTriangle,
      label: '404 · Page Not Found',
      title: 'We could not find that page',
      desc: 'The link may have moved or the URL might be typed incorrectly.',
      color: 'text-[#F59E0B]',
    },
    '403': {
      icon: Lock,
      label: '403 · Unauthorized Access',
      title: 'Permission required for this area',
      desc: 'Your current account role does not have access to this administrative or restricted workspace.',
      color: 'text-[#DC2626]',
    },
    '500': {
      icon: ServerCrash,
      label: '500 · Server Error',
      title: 'An unexpected service error occurred',
      desc: 'Please retry in a moment or return to the SEVA homepage.',
      color: 'text-[#DC2626]',
    },
    maintenance: {
      icon: Wrench,
      label: 'Scheduled Maintenance',
      title: 'SEVA is undergoing planned maintenance',
      desc: 'We are improving platform reliability and will be back shortly.',
      color: 'text-[#2563EB]',
    },
  }[code];

  const Icon = meta.icon;

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center">
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-8 sm:p-10 space-y-5">
        <div className={`mx-auto w-12 h-12 rounded-xl bg-[#F7F9FC] dark:bg-slate-800 flex items-center justify-center ${meta.color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <p className="font-mono text-xs font-semibold text-[#64748B]">{meta.label}</p>
        <h1 className="font-display text-2xl font-bold text-[#142B4A] dark:text-white">{meta.title}</h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">{meta.desc}</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold"
          >
            Back to Home
          </button>
          {code === '403' && (
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="px-5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium"
            >
              Sign in to Admin Portal
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
