import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { SevaLogo } from '../components/SevaLogo';
import { FormField } from '../components/ui/CommonUI';
import { useApp } from '../context/AppContext';
import { INDIAN_STATES_CITIES } from '../data/demoData';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { AdminRole, LanguageCode } from '../types';

const GoogleButton: React.FC<{ label: string; onClick: () => void; loading?: boolean }> = ({
  label,
  onClick,
  loading,
}) => (
  <button
    type="button"
    disabled={loading}
    onClick={onClick}
    className="w-full py-2.5 px-4 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F7F9FC] dark:hover:bg-slate-800 text-sm font-semibold text-[#142B4A] dark:text-white flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50"
  >
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
    <span>{loading ? 'Connecting...' : label}</span>
  </button>
);

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, signInWithEmail, loginDemoRole, navigate } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogle = async () => {
    setLoading(true);
    setError('');
    const res = await signInWithGoogle();
    setLoading(false);
    if (res.ok) {
      navigate('/dashboard');
    } else {
      setError(res.error || 'Google sign-in failed.');
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and 6+ character password.');
      return;
    }
    setLoading(true);
    setError('');
    const res = await signInWithEmail(email, password);
    setLoading(false);
    if (res.ok) {
      navigate('/dashboard');
    } else {
      const msg = res.error || 'Sign-in failed.';
      if (msg.includes('operation-not-allowed')) {
        setError('Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password → Enable). You can use Continue with Google immediately.');
      } else {
        setError(msg);
      }
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center"><SevaLogo variant="vertical" size="md" /></div>
        <h1 className="font-display text-2xl font-bold text-[#142B4A] dark:text-white pt-2">Sign in to SEVA</h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Connected to Firebase Authentication & Cloud Firestore (`seva-bd4f7`).
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-5">
        <GoogleButton label="Continue with Google" onClick={handleGoogle} loading={loading} />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E5EAF1] dark:border-slate-800" />
          <span className="shrink mx-3 text-xs text-[#64748B]">or sign in with email</span>
          <div className="flex-grow border-t border-[#E5EAF1] dark:border-slate-800" />
        </div>

        <form onSubmit={handleEmailSignIn} className="space-y-4">
          <FormField label="Email Address" htmlFor="login-email" required>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <FormField label="Password" htmlFor="login-pw" required>
            <input
              id="login-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          {error && (
            <div role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 text-xs text-[#DC2626] dark:text-red-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <button type="button" onClick={() => navigate('/forgot-password')} className="text-[#2563EB] hover:underline">
              Forgot password?
            </button>
            <button type="button" onClick={() => navigate('/register')} className="text-[#2563EB] hover:underline">
              Create account
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 space-y-2">
          <p className="text-xs font-medium text-[#64748B] dark:text-slate-400">Quick Access & Preview</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => { loginDemoRole('customer'); navigate('/dashboard'); }}
              className="py-2 px-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#142B4A] dark:text-white hover:bg-[#F7F9FC] dark:hover:bg-slate-800"
            >
              Customer Preview
            </button>
            <button
              type="button"
              onClick={() => navigate('/pro/register')}
              className="py-2 px-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#142B4A] dark:text-white hover:bg-[#F7F9FC] dark:hover:bg-slate-800"
            >
              Join as Pro
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="py-2 px-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#142B4A] dark:text-white hover:bg-[#F7F9FC] dark:hover:bg-slate-800"
            >
              Admin Console
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const {
    signInWithGoogle,
    signUpWithEmail,
    resendVerificationEmail,
    refreshVerificationStatus,
    needsEmailVerification,
    firebaseUser,
    navigate,
    language,
  } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState('Karnataka');
  const [city, setCity] = useState('Bengaluru');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(language);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verificationPending, setVerificationPending] = useState(false);

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError('');
    const res = await signInWithGoogle();
    setLoading(false);
    if (res.ok) {
      navigate('/dashboard');
    } else {
      setError(res.error || 'Google sign-up failed.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
      setError('Please enter your full name, valid email, and an 8+ character password.');
      return;
    }
    if (!acceptedTerms) {
      setError('You must accept the Terms & Conditions and Privacy Policy.');
      return;
    }

    setLoading(true);
    setError('');
    const res = await signUpWithEmail({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      phone: phone.trim(),
      state,
      city,
      preferredLanguage,
    });
    setLoading(false);

    if (!res.ok) {
      const msg = res.error || 'Sign-up failed.';
      if (msg.includes('operation-not-allowed')) {
        setError('Email/Password sign-up is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password → Enable). Please enable it there or use Google Sign-Up above.');
      } else {
        setError(msg);
      }
      return;
    }

    if (res.needsVerification) {
      setVerificationPending(true);
    } else {
      navigate('/dashboard');
    }
  };

  if (verificationPending || needsEmailVerification) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <MailCheck className="w-6 h-6 text-[#16A36A]" />
            <h1 className="font-display text-xl font-bold text-[#142B4A] dark:text-white">
              Verify Your Email Address
            </h1>
          </div>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            We sent a verification link to <strong className="text-[#142B4A] dark:text-white">{firebaseUser?.email || email}</strong>.
            SEVA’s Firestore security rules require a verified email before saving bookings, listings, or public profile data.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={async () => {
                const verified = await refreshVerificationStatus();
                if (verified) navigate('/dashboard');
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#16A36A] hover:bg-[#128455] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              I’ve Verified — Refresh Status
            </button>
            <button
              type="button"
              onClick={() => void resendVerificationEmail()}
              className="w-full py-2.5 px-4 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182230] dark:text-slate-200"
            >
              Resend Verification Email
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white">
          Create your SEVA Account
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Sign up with Google or Email to persist your profile, bookings, and community posts in Cloud Firestore.
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 space-y-5">
        <GoogleButton label="Sign up with Google" onClick={handleGoogleSignUp} loading={loading} />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E5EAF1] dark:border-slate-800" />
          <span className="shrink mx-3 text-xs text-[#64748B]">or register with email</span>
          <div className="flex-grow border-t border-[#E5EAF1] dark:border-slate-800" />
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <FormField label="Full Name" htmlFor="reg-name" required>
            <input
              id="reg-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Priya Nair"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Email Address" htmlFor="reg-email" required>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              />
            </FormField>
            <FormField label="Mobile Number" htmlFor="reg-phone">
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              />
            </FormField>
          </div>

          <FormField label="Password" htmlFor="reg-pw" required hint="Minimum 8 characters. Secured by Firebase Auth.">
            <input
              id="reg-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="State" htmlFor="reg-state" required>
              <select
                id="reg-state"
                value={state}
                onChange={(e) => {
                  const st = e.target.value;
                  setState(st);
                  setCity(INDIAN_STATES_CITIES[st]?.[0] || '');
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                {Object.keys(INDIAN_STATES_CITIES).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </FormField>
            <FormField label="City" htmlFor="reg-city" required>
              <select
                id="reg-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                {(INDIAN_STATES_CITIES[state] || [city]).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Preferred Language" htmlFor="reg-lang" required>
              <select
                id="reg-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.nativeName} ({l.name})</option>
                ))}
              </select>
            </FormField>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#64748B] dark:text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#2563EB] w-4 h-4"
            />
            <span>
              I agree to SEVA’s{' '}
              <button type="button" onClick={() => navigate('/terms')} className="text-[#2563EB] underline">Terms & Conditions</button>
              {' '}and{' '}
              <button type="button" onClick={() => navigate('/privacy')} className="text-[#2563EB] underline">Privacy Policy</button>.
            </span>
          </label>

          {error && (
            <div role="alert" className="rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 text-xs text-[#DC2626] dark:text-red-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1746A2] text-white text-sm font-semibold disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { sendResetPasswordEmail, navigate, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <KeyRound className="w-5 h-5 text-[#2563EB]" />
          <h1 className="font-display text-xl font-bold text-[#142B4A] dark:text-white">Forgot Password</h1>
        </div>
        {sent ? (
          <div className="space-y-4">
            <p className="text-sm text-[#16A36A] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Firebase password reset email sent to {email}.
            </p>
            <button type="button" onClick={() => navigate('/login')} className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold">
              Back to Sign In
            </button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!email.includes('@')) return;
              const res = await sendResetPasswordEmail(email);
              if (res.ok) {
                setSent(true);
                showToast({ type: 'info', title: 'Password reset email sent' });
              } else {
                setError(res.error || 'Could not send reset email.');
              }
            }}
            className="space-y-4"
          >
            <FormField label="Registered Email" htmlFor="fp-email" required>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
              />
            </FormField>
            {error && <p className="text-xs text-[#DC2626]">{error}</p>}
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold">
              Send Reset Email
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const { navigate } = useApp();
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 space-y-4">
        <h1 className="font-display text-xl font-bold text-[#142B4A] dark:text-white">Reset Password</h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Password resets are completed via the secure link sent to your registered email by Firebase Authentication.
        </p>
        <button type="button" onClick={() => navigate('/forgot-password')} className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold">
          Request Reset Email
        </button>
      </div>
    </div>
  );
};

export const AdminLoginPage: React.FC = () => {
  const { signInWithGoogle, loginDemoRole, navigate } = useApp();
  const [selectedRole, setSelectedRole] = useState<AdminRole>('Super Admin');
  const [email, setEmail] = useState('anandaswain703@gmail.com');

  const roles: AdminRole[] = [
    'Super Admin',
    'Admin',
    'Verification Manager',
    'Support Manager',
    'Finance Manager',
    'Moderator',
  ];

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-[#2563EB]" />
          <div>
            <h1 className="font-display text-xl font-bold text-[#142B4A] dark:text-white">SEVA Admin Portal</h1>
            <p className="text-xs text-[#64748B] dark:text-slate-400">Sign in with your verified Admin Google account</p>
          </div>
        </div>

        <GoogleButton
          label="Sign in with Admin Google Account"
          onClick={async () => {
            const res = await signInWithGoogle();
            if (res.ok) navigate('/admin/dashboard');
          }}
        />

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E5EAF1] dark:border-slate-800" />
          <span className="shrink mx-3 text-xs text-[#64748B]">or UI preview mode</span>
          <div className="flex-grow border-t border-[#E5EAF1] dark:border-slate-800" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            loginDemoRole('admin', selectedRole);
            navigate('/admin/dashboard');
          }}
          className="space-y-4"
        >
          <FormField label="Admin Email (Preview)" htmlFor="adm-email">
            <input
              id="adm-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            />
          </FormField>

          <FormField label="Select RBAC Role (Demo Preview)" htmlFor="adm-role">
            <select
              id="adm-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as AdminRole)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F7F9FC] dark:bg-slate-900 text-sm text-[#182230] dark:text-white"
            >
              {roles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </FormField>

          <button type="submit" className="w-full py-2.5 rounded-lg bg-[#142B4A] hover:bg-[#1E3A63] text-white text-sm font-semibold">
            Preview Admin Console
          </button>
        </form>
      </div>
    </div>
  );
};
