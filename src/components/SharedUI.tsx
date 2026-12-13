import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { AdmissionStatus, University, VerificationLabel } from '../types/unipath';

export function UniPathLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="28" height="28" rx="6" fill="#1E3A8A" />
        <path
          d="M7 18.5L14 7.5L21 18.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 18.5L14 13L17.5 18.5"
          stroke="#A78BFA"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="21" r="1.5" fill="#FFFFFF" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-slate-900">
        UniPath
      </span>
    </span>
  );
}

export function AdmissionStatusText({ status }: { status: AdmissionStatus }) {
  if (status === 'Open') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Admissions Open</span>
      </span>
    );
  }
  if (status === 'Upcoming') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Upcoming Intake</span>
      </span>
    );
  }
  if (status === 'Closed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Admissions Closed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
      <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Not Verified</span>
    </span>
  );
}

export function VerificationText({ status }: { status: VerificationLabel }) {
  if (status === 'Officially Verified') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Officially Verified</span>
      </span>
    );
  }
  if (status === 'Third-Party Source') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 whitespace-nowrap">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Third-Party Source</span>
      </span>
    );
  }
  if (status === 'Needs Verification') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Needs Verification</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
      <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Demonstration Data</span>
    </span>
  );
}

export function UniversityVisual({
  university,
  aspect = 'h-36',
}: {
  university: University;
  aspect?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = university.shortName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  if (university.campusImage && !imgFailed) {
    return (
      <div className={`relative w-full ${aspect} overflow-hidden rounded-lg bg-slate-100 border border-slate-200`}>
        <img
          src={university.campusImage}
          alt={university.campusImageAlt ?? `${university.name} campus`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full ${aspect} rounded-lg border border-slate-200 bg-gradient-to-br from-slate-900 via-blue-950 to-violet-950 flex items-center justify-between px-5 text-white`}
    >
      <div className="min-w-0 pr-3">
        <span className="font-mono text-xs text-blue-200 block truncate">
          {university.city}, {university.country}
        </span>
        <span className="font-display text-xl font-bold tracking-tight block">{initials}</span>
        <span className="text-[11px] text-slate-300 truncate block">{university.shortName}</span>
      </div>
      <Building2 className="w-7 h-7 text-violet-300 opacity-80 shrink-0" aria-hidden="true" />
    </div>
  );
}

export function UniversityMonogram({
  university,
  size = 'md',
}: {
  university: University;
  size?: 'sm' | 'md';
}) {
  const firstToken = university.shortName.split(/[\s-]/)[0] ?? university.shortName;
  const initials = firstToken
    .replace(/[^A-Za-z0-9]/g, '')
    .slice(0, 4)
    .toUpperCase();
  const dims = size === 'sm' ? 'w-10 h-9 text-[11px]' : 'w-12 h-11 text-xs';
  return (
    <div
      className={`${dims} rounded-lg bg-blue-950 text-white font-display font-bold tracking-tight flex items-center justify-center shrink-0 border border-blue-900`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}
