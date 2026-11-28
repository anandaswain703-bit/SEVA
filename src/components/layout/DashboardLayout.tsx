import React, { useState } from 'react';
import { ChevronRight, LogOut, Menu, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export interface SidebarNavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  badgeCount?: number;
}

export const DashboardLayout: React.FC<{
  title: string;
  subtitle?: string;
  breadcrumb: string[];
  navItems: SidebarNavItem[];
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, breadcrumb, navItems, headerActions, children }) => {
  const { route, navigate, currentUser, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* Mobile Sidebar Toggle */}
        <div className="w-full lg:hidden flex items-center justify-between bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 rounded-xl px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">{breadcrumb.join(' / ')}</p>
            <p className="font-display font-semibold text-sm text-[#142B4A] dark:text-white truncate">{title}</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle dashboard navigation"
            className="p-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182230] dark:text-white"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* DashboardSidebar */}
        <aside
          aria-label="Dashboard sidebar"
          className={`${
            sidebarOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-64 shrink-0 bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 space-y-1`}
        >
          {currentUser && (
            <div className="px-3 py-3 mb-2 border-b border-[#E5EAF1] dark:border-slate-800">
              <p className="font-display font-semibold text-sm text-[#142B4A] dark:text-white truncate">
                {currentUser.fullName}
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                {currentUser.role === 'admin'
                  ? currentUser.adminRole || 'Admin'
                  : currentUser.role === 'professional'
                  ? 'Professional Account'
                  : 'Member Account'}{' '}
                · {currentUser.city}
              </p>
            </div>
          )}

          {navItems.map((item) => {
            const active = route === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  navigate(item.path);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#182230] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded ${
                      active ? 'bg-white/20 text-white' : 'bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
              </button>
            );
          })}

          {currentUser && (
            <div className="pt-2 mt-2 border-t border-[#E5EAF1] dark:border-slate-800">
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </aside>

        {/* Main Workspace Viewport */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* DashboardHeader */}
          <div className="bg-white dark:bg-[#111827] border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400">
                {breadcrumb.map((crumb, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <ChevronRight className="w-3.5 h-3.5" />}
                    <span>{crumb}</span>
                  </React.Fragment>
                ))}
              </nav>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#142B4A] dark:text-white tracking-tight">
                {title}
              </h1>
              {subtitle && <p className="text-sm text-[#64748B] dark:text-slate-400">{subtitle}</p>}
            </div>
            {headerActions && <div className="flex items-center gap-3 shrink-0">{headerActions}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
};
