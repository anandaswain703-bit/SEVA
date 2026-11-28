import React, { useEffect } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SafeImage: React.FC<{
  src?: string;
  alt: string;
  fallbackText: string;
  className?: string;
  aspectClass?: string;
}> = ({ src, alt, fallbackText, className = '', aspectClass = '' }) => {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#142B4A] via-[#1E3A63] to-[#16A36A]/80 text-white font-display font-bold tracking-tight select-none ${aspectClass} ${className}`}
      >
        <span className="text-lg sm:text-xl">{fallbackText}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${aspectClass} ${className}`}
    />
  );
};

export const StatusText: React.FC<{
  status: string;
}> = ({ status }) => {
  const s = status.toLowerCase();
  let Icon = Clock;
  let colorClass = 'text-amber-700 dark:text-amber-400';

  if (s.includes('verified') && !s.includes('pending')) {
    Icon = ShieldCheck;
    colorClass = 'text-[#16A36A] dark:text-emerald-400';
  } else if (s.includes('completed') || s.includes('accepted') || s.includes('confirmed') || s.includes('resolved') || s.includes('ready') || s.includes('authorized')) {
    Icon = CheckCircle2;
    colorClass = 'text-[#16A36A] dark:text-emerald-400';
  } else if (s.includes('rejected') || s.includes('cancelled') || s.includes('disputed') || s.includes('failed')) {
    Icon = XCircle;
    colorClass = 'text-[#DC2626] dark:text-red-400';
  } else if (s.includes('in progress') || s.includes('assigned') || s.includes('review')) {
    Icon = Info;
    colorClass = 'text-[#2563EB] dark:text-blue-400';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${colorClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};

export const FormField: React.FC<{
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, htmlFor, required, error, hint, children }) => (
  <div className="space-y-1.5">
    <label htmlFor={htmlFor} className="block text-sm font-medium text-[#182230] dark:text-slate-200">
      {label}
      {required && <span className="text-[#DC2626] ml-0.5" aria-hidden="true">*</span>}
    </label>
    {children}
    {hint && !error && <p className="text-xs text-[#64748B] dark:text-slate-400">{hint}</p>}
    {error && (
      <p role="alert" className="text-xs text-[#DC2626] dark:text-red-400 flex items-center gap-1">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{error}</span>
      </p>
    )}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidthClass = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#142B4A]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 shadow-xl p-6`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5EAF1] dark:border-slate-800">
          <div>
            <h2 id="modal-title" className="font-display text-lg font-bold text-[#142B4A] dark:text-white">
              {title}
            </h2>
            {subtitle && <p className="text-sm text-[#64748B] dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[#64748B] hover:text-[#182230] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
};

export const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between pt-4 border-t border-[#E5EAF1] dark:border-slate-800">
      <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
        Page {currentPage} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>
        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
};

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading content">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-16 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse border border-[#E5EAF1] dark:border-slate-800"
      />
    ))}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}> = ({ title, description, actionLabel, onAction, icon }) => (
  <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-[#111827] p-8 sm:p-10 text-center">
    <div className="mx-auto w-11 h-11 rounded-xl bg-[#F7F9FC] dark:bg-slate-800 flex items-center justify-center text-[#2563EB] mb-4">
      {icon || <Info className="w-5 h-5" />}
    </div>
    <h3 className="font-display text-base font-semibold text-[#142B4A] dark:text-white">{title}</h3>
    <p className="text-sm text-[#64748B] dark:text-slate-400 max-w-md mx-auto mt-1.5">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg bg-[#2563EB] text-white hover:bg-[#1746A2] transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Something went wrong', message, onRetry }) => (
  <div role="alert" className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/30 p-6 flex items-start gap-3">
    <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
    <div className="flex-1">
      <h3 className="font-display text-sm font-semibold text-[#182230] dark:text-white">{title}</h3>
      <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 px-4 py-1.5 text-xs font-medium rounded-lg bg-[#DC2626] text-white hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  </div>
);

export const DemoNoticeBar: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { t } = useApp();
  return (
    <div className={`rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F7F9FC] dark:bg-slate-900/80 text-xs text-[#64748B] dark:text-slate-300 flex items-start gap-2.5 ${compact ? 'px-3 py-2' : 'px-4 py-2.5'}`}>
      <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
      <span>{t.demoPreviewBanner}</span>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div aria-live="polite" className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]">
      {toasts.map((toast) => {
        const icon =
          toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
          ) : toast.type === 'error' ? (
            <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
          ) : toast.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          );
        return (
          <div
            key={toast.id}
            className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-700 shadow-lg p-3.5 flex items-start gap-3"
          >
            {icon}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#182230] dark:text-white">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 text-[#64748B] hover:text-[#182230] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
