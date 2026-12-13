import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bookmark,
  Bot,
  CalendarClock,
  Compass,
  GitCompare,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { AppPage } from '../types/unipath';
import { UniPathLogo } from './SharedUI';

interface NavItem {
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'explorer', label: 'Universities', icon: Search },
  { id: 'portals', label: 'Global Portals', icon: Globe },
  { id: 'finder', label: 'Smart Fit Engine', icon: Sparkles },
  { id: 'scholarships', label: 'Scholarships', icon: Award },
  { id: 'compare', label: 'Compare', icon: GitCompare },
  { id: 'performance', label: 'Performance', icon: BarChart3 },
  { id: 'counsellor', label: 'AI Counsellor', icon: Bot },
  { id: 'tracker', label: 'Admission Tracker', icon: CalendarClock },
  { id: 'saved', label: 'Saved Items', icon: Bookmark },
  { id: 'profile', label: 'Student Profile', icon: UserCircle },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES: Record<AppPage, string> = {
  landing: 'UniPath',
  auth: 'Account Access',
  dashboard: 'Student Dashboard',
  explorer: 'University Explorer',
  'university-details': 'University Profile',
  portals: 'Global National Study Portals',
  finder: 'Smart University Finder',
  scholarships: 'Scholarship Explorer',
  'scholarship-details': 'Scholarship Details',
  compare: 'University Comparison',
  performance: 'Performance Intelligence',
  counsellor: 'UniPath AI Counsellor',
  tracker: 'Admission Tracker',
  saved: 'Saved Universities & Scholarships',
  profile: 'Student Profile',
  settings: 'Settings & Data Transparency',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    page,
    navigate,
    user,
    profile,
    logout,
    compareIds,
    savedUniversityIds,
    savedScholarshipIds,
  } = useUniPath();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: AppPage) => {
    setMobileMenuOpen(false);
    navigate(id);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="text-left focus-visible:outline-2 focus-visible:outline-blue-800 rounded-md"
            aria-label="Go to UniPath landing page"
          >
            <UniPathLogo />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              page === item.id ||
              (item.id === 'explorer' && page === 'university-details') ||
              (item.id === 'scholarships' && page === 'scholarship-details');
            const badgeCount =
              item.id === 'compare'
                ? compareIds.length
                : item.id === 'saved'
                ? savedUniversityIds.length + savedScholarshipIds.length
                : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount !== null && badgeCount > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-blue-200' : 'text-slate-500'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="text-xs text-slate-600">
            <p className="font-semibold text-slate-900 truncate">{profile.fullName}</p>
            <p className="truncate text-slate-500">
              {user
                ? user.authMode === 'verified-email' && user.verified
                  ? `Verified · ${user.email}`
                  : 'Offline Demo Session'
                : 'Guest Demo Mode'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-violet-700 text-white text-xs font-medium hover:bg-violet-800 transition-colors whitespace-nowrap"
              >
                <span>Sign In / Register</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Header (compact <= 56px) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="focus-visible:outline-2 focus-visible:outline-blue-800 rounded"
          aria-label="Go to UniPath landing page"
        >
          <UniPathLogo />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('finder')}
            className="px-3 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-medium whitespace-nowrap"
          >
            Fit Finder
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="w-72 max-w-[85vw] h-full bg-white border-r border-slate-200 p-4 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 mb-3 border-b border-slate-200">
                <UniPathLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1" aria-label="Mobile workspace navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = page === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap ${
                        isActive ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => handleNav(user ? 'profile' : 'auth')}
                className="w-full px-3 py-2.5 rounded-lg bg-violet-700 text-white text-sm font-medium"
              >
                {user ? profile.fullName : 'Sign In / Register'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Desktop Top Bar */}
        <header className="hidden lg:flex h-16 bg-white border-b border-slate-200 px-8 items-center justify-between gap-6 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0">
            <Compass className="w-4 h-4 text-blue-900 shrink-0" aria-hidden="true" />
            <span className="font-medium text-slate-900 truncate">{PAGE_TITLES[page]}</span>
            <span aria-hidden="true">·</span>
            <span className="text-xs text-slate-500 truncate">
              {user?.authMode === 'verified-email' && user.verified
                ? `Verified Account (${user.email})`
                : 'Offline Demo Mode (Local Storage)'}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('counsellor')}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Ask AI Counsellor
            </button>
            <button
              type="button"
              onClick={() => navigate('finder')}
              className="px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-950 transition-colors whitespace-nowrap shrink-0"
            >
              Find My University
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}