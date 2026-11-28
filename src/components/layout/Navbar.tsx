import React, { useState } from 'react';
import {
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../../i18n/translations';
import { SevaLogo } from '../SevaLogo';

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    theme,
    toggleTheme,
    language,
    setLanguage,
    t,
    announcementVisible,
    dismissAnnouncement,
    currentUser,
    logout,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const navItems = [
    { label: t.navHome, path: '/' },
    { label: t.navServices, path: '/services' },
    { label: t.navCommunity, path: '/community' },
    { label: t.navBecomePro, path: '/become-professional' },
    { label: t.navAbout, path: '/about' },
  ];

  const currentLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  const dashboardPath =
    currentUser?.role === 'admin'
      ? '/admin/dashboard'
      : currentUser?.role === 'professional'
      ? '/pro/dashboard'
      : '/dashboard';

  const handleNav = (path: string) => {
    setMobileOpen(false);
    setLangMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      {announcementVisible && (
        <div className="bg-[#142B4A] text-white text-xs py-2 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <p className="truncate font-normal text-slate-100">
              {t.announcementText}
            </p>
            <button
              type="button"
              onClick={dismissAnnouncement}
              aria-label="Dismiss announcement"
              className="p-1 rounded hover:bg-white/10 text-slate-200 hover:text-white transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B111E]/95 backdrop-blur-sm border-b border-[#E5EAF1] dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            aria-label="SEVA Home"
            className="inline-flex items-center whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2"
          >
            <SevaLogo variant="horizontal" size="md" />
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
              const active = route === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#2563EB] dark:text-blue-400 border-[#2563EB] dark:border-blue-400'
                      : 'text-[#64748B] dark:text-slate-300 border-transparent hover:text-[#142B4A] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language selector, Theme toggle, Primary Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                aria-expanded={langMenuOpen}
                aria-label="Select language"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="hidden sm:inline">{currentLangObj.nativeName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
              </button>

              {langMenuOpen && (
                <div
                  role="menu"
                  aria-label="Supported Indian languages"
                  className="absolute right-0 mt-2 w-56 max-h-80 overflow-y-auto rounded-xl bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-700 shadow-xl py-1.5 z-50"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-[#F7F9FC] dark:hover:bg-slate-800 transition-colors ${
                        language === lang.code
                          ? 'text-[#2563EB] dark:text-blue-400 font-semibold'
                          : 'text-[#182230] dark:text-slate-200'
                      }`}
                    >
                      <span>{lang.nativeName}</span>
                      <span className="text-xs text-[#64748B] dark:text-slate-400">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#142B4A]" />}
            </button>

            {/* Primary CTA */}
            {currentUser ? (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNav(dashboardPath)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#142B4A] dark:bg-[#2563EB] text-white hover:bg-[#1E3A63] dark:hover:bg-[#1746A2] transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="w-4 h-4" />
                  <span>{t.navDashboard}</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  aria-label={t.navLogout}
                  className="p-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#64748B] hover:text-[#DC2626] dark:text-slate-300 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleNav('/login')}
                  className="px-3 py-2 text-sm font-medium text-[#142B4A] dark:text-slate-200 hover:text-[#2563EB] whitespace-nowrap shrink-0 transition-colors"
                >
                  {t.navLogin}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/register')}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-[#2563EB] text-white hover:bg-[#1746A2] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.navSignUp}
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-[#0B111E] px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  route === item.path
                    ? 'bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400'
                    : 'text-[#182230] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col gap-2">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav(dashboardPath)}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#2563EB] text-white text-sm font-medium"
                  >
                    {t.navDashboard} ({currentUser.fullName})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="w-full py-2.5 px-4 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#DC2626]"
                  >
                    {t.navLogout}
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleNav('/login')}
                    className="py-2.5 px-4 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182230] dark:text-white"
                  >
                    {t.navLogin}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('/register')}
                    className="py-2.5 px-4 rounded-lg bg-[#2563EB] text-white text-sm font-medium"
                  >
                    {t.navSignUp}
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => handleNav('/admin/login')}
                className="text-xs text-left px-3 py-1.5 text-[#64748B] dark:text-slate-400 hover:text-[#2563EB]"
              >
                Admin Console Access
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
