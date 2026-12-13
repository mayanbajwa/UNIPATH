import React from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { UniPathProvider, useUniPath } from './context/UniPathContext';
import { AppShell } from './components/AppShell';
import { GlobalPortalsView } from './components/GlobalPortalsView';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { UniversityDetailsPage } from './pages/UniversityDetailsPage';
import { FinderPage } from './pages/FinderPage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';
import { ScholarshipDetailsPage } from './pages/ScholarshipDetailsPage';
import { ComparePage } from './pages/ComparePage';
import { PerformancePage } from './pages/PerformancePage';
import { CounsellorPage } from './pages/CounsellorPage';
import { TrackerPage } from './pages/TrackerPage';
import { SavedPage } from './pages/SavedPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

function ToastBanner() {
  const { toast, dismissToast } = useUniPath();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white rounded-xl px-4 py-3 shadow-lg border border-slate-700 flex items-center gap-3 text-xs font-medium"
    >
      {toast.type === 'success' ? (
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
      ) : toast.type === 'error' ? (
        <XCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
      ) : (
        <Info className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="text-slate-400 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function PageRouter() {
  const { page, user } = useUniPath();

  if (page === 'landing') {
    return <LandingPage />;
  }
  if (page === 'auth' || (user && !user.verified)) {
    return <AuthPage />;
  }

  let content: React.ReactNode;
  switch (page) {
    case 'dashboard':
      content = <DashboardPage />;
      break;
    case 'explorer':
      content = <ExplorerPage />;
      break;
    case 'university-details':
      content = <UniversityDetailsPage />;
      break;
    case 'portals':
      content = <GlobalPortalsView />;
      break;
    case 'finder':
      content = <FinderPage />;
      break;
    case 'scholarships':
      content = <ScholarshipsPage />;
      break;
    case 'scholarship-details':
      content = <ScholarshipDetailsPage />;
      break;
    case 'compare':
      content = <ComparePage />;
      break;
    case 'performance':
      content = <PerformancePage />;
      break;
    case 'counsellor':
      content = <CounsellorPage />;
      break;
    case 'tracker':
      content = <TrackerPage />;
      break;
    case 'saved':
      content = <SavedPage />;
      break;
    case 'profile':
      content = <ProfilePage />;
      break;
    case 'settings':
      content = <SettingsPage />;
      break;
    default:
      content = <DashboardPage />;
  }

  return <AppShell>{content}</AppShell>;
}

export default function App() {
  return (
    <UniPathProvider>
      <PageRouter />
      <ToastBanner />
    </UniPathProvider>
  );
}