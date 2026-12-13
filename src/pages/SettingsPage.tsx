import React from 'react';
import { Database, Download, RefreshCw, ShieldCheck } from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';

export function SettingsPage() {
  const {
    profile,
    savedUniversityIds,
    savedScholarshipIds,
    applications,
    resetDemoData,
    showToast,
  } = useUniPath();

  const handleExport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      profile,
      savedUniversityIds,
      savedScholarshipIds,
      applications,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'unipath-student-export.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported your local student data as JSON.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Settings, Persistence & Trust Architecture
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your browser-persisted demo workspace, review UniPath’s data trust model, and see how Firebase Authentication and Cloud Firestore connect when provisioned.
        </p>
      </section>

      {/* Workspace Persistence & Email Verification */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
          <Database className="w-4 h-4 text-blue-900" aria-hidden="true" />
          <span>Account Verification & Workspace Persistence</span>
        </h2>
        <p className="text-sm text-slate-600">
          Verified student accounts authenticate via real email MX validation and 6-digit OTP verification, syncing saved preferences securely to the backend without storing session tokens in browser storage. In Offline Demo Mode, workspace data stays in browser <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export My Data (JSON)</span>
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 bg-red-50 text-xs font-semibold text-red-800 hover:bg-red-100"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Reset Workspace Data</span>
          </button>
        </div>
      </section>

      {/* Connecting Firebase Later */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Connecting Firebase Authentication & Cloud Firestore
        </h2>
        <p className="text-sm text-slate-600">
          UniPath’s data collections are structured cleanly into separate entities (users, universities, programs, scholarships, university statistics, saved items, applications, deadlines, and counselling threads) for straightforward migration to Cloud Firestore:
        </p>
        <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700 leading-relaxed">
          <li>Provision a Firebase project and enable Google Sign-In in Firebase Authentication.</li>
          <li>Create a Cloud Firestore database and enforce per-user security rules for <code className="font-mono bg-slate-100 px-1 rounded">users/{'{uid}'}</code> subcollections (<code className="font-mono bg-slate-100 px-1 rounded">applications</code>, <code className="font-mono bg-slate-100 px-1 rounded">saved</code>, <code className="font-mono bg-slate-100 px-1 rounded">threads</code>).</li>
          <li>Import <code className="font-mono bg-slate-100 px-1 rounded">universities</code>, <code className="font-mono bg-slate-100 px-1 rounded">programs</code>, <code className="font-mono bg-slate-100 px-1 rounded">scholarships</code>, and <code className="font-mono bg-slate-100 px-1 rounded">university_stats</code> as read-only collections updated by verified institutional data pipelines.</li>
        </ol>
      </section>

      {/* Data Trust & Business Model */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          <span>Data Sources, Verification Labels & Ethical Business Model</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
            <p className="font-semibold text-slate-900">Supported Verification Sources</p>
            <p>• Pakistan: HEC, PEC, NCEAC, PMDC, NBEAC, official university portals, PEEF, and USEFP.</p>
            <p>• International: Official university admissions portals, national education registries (HESA, DAAD, YÖK), and UNESCO datasets.</p>
            <p>• Labels: Officially Verified, Third-Party Source, Demonstration Data, Needs Verification.</p>
          </div>
          <div className="border border-slate-200 rounded-lg p-4 space-y-1.5">
            <p className="font-semibold text-slate-900">Startup Sustainability Guardrails</p>
            <p>• Freemium student tools & optional premium advising features.</p>
            <p>• Institutional profile portals & clearly labeled sponsored university placements.</p>
            <p>• Sponsored placements NEVER modify a student’s Fit Score or eligibility tier, and personal student profiles are never sold.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
