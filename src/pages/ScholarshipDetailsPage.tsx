import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { SCHOLARSHIPS } from '../data/scholarships';
import { UNIVERSITIES } from '../data/universities';
import { matchScholarshipToProfile } from '../utils/scholarshipMatcher';
import { formatDeadline, formatPercent, formatPKR } from '../utils/formatters';
import { VerificationText } from '../components/SharedUI';

export function ScholarshipDetailsPage() {
  const {
    selectedScholarshipId,
    profile,
    savedScholarshipIds,
    toggleSaveScholarship,
    navigate,
  } = useUniPath();

  const scholarship = useMemo(
    () => SCHOLARSHIPS.find((s) => s.id === selectedScholarshipId) ?? SCHOLARSHIPS[0],
    [selectedScholarshipId]
  );

  const match = useMemo(
    () => matchScholarshipToProfile(scholarship, profile),
    [scholarship, profile]
  );

  const linkedUnis = useMemo(
    () => UNIVERSITIES.filter((u) => scholarship.linkedUniversityIds.includes(u.id)),
    [scholarship.linkedUniversityIds]
  );

  const isSaved = savedScholarshipIds.includes(scholarship.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('scholarships')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Scholarship Explorer</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleSaveScholarship(scholarship.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold ${
              isSaved
                ? 'border-violet-700 bg-violet-50 text-violet-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save Scholarship'}</span>
          </button>
          <a
            href={scholarship.officialLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-950"
          >
            <span>Official Application Portal</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-violet-800">{scholarship.category}</span>
            <span aria-hidden="true">·</span>
            <span>{scholarship.country}</span>
            <span aria-hidden="true">·</span>
            <span>{scholarship.degreeLevels.join(' / ')}</span>
          </div>
          <VerificationText status={scholarship.verificationStatus} />
        </div>

        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {scholarship.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">Provided by {scholarship.provider}</p>

        <p className="mt-4 text-sm text-slate-700 leading-relaxed">
          {scholarship.financialCoverageSummary}
        </p>

        <dl className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <dt className="text-xs text-slate-500">Minimum Academic Marks</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
              {formatPercent(scholarship.minPercentageRequired)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Monthly Income Ceiling</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
              {scholarship.maxFamilyIncomeMonthlyPKR !== null
                ? formatPKR(scholarship.maxFamilyIncomeMonthlyPKR)
                : 'Not income-capped / Merit'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Opening Date</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
              {formatDeadline(scholarship.openingDate)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Application Deadline</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
              {formatDeadline(scholarship.deadline)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Coverage & Eligibility Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Financial Coverage Breakdown
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-slate-600">Tuition Fee Coverage</span>
              <span className="font-semibold text-slate-900">
                {scholarship.coversTuition ? 'Covered' : 'Not Covered'}
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-600">Accommodation / Hostel</span>
              <span className="font-semibold text-slate-900">
                {scholarship.coversAccommodation ? 'Covered' : 'Not Covered'}
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-600">Airfare / Travel Allowance</span>
              <span className="font-semibold text-slate-900">
                {scholarship.coversTravel ? 'Covered' : 'Not Covered'}
              </span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-slate-600">Living Stipend</span>
              <span className="font-semibold text-slate-900">
                {scholarship.coversStipend
                  ? scholarship.stipendAmountText ?? 'Included'
                  : 'Not Covered'}
              </span>
            </li>
          </ul>
          <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600">
            <strong>Eligibility Notes:</strong> {scholarship.eligibilityNotes}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Personal Profile Match ({profile.fullName})
          </h2>
          <div className="mt-4 space-y-3">
            <p className="inline-flex items-center gap-2 text-sm font-bold text-blue-900">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Status: {match.matchStatus}</span>
            </p>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {match.matchReasons.map((r, i) => (
                <li key={i}>• {r}</li>
              ))}
              {match.cautions.map((c, i) => (
                <li key={i} className="text-amber-800">
                  • {c}
                </li>
              ))}
            </ul>
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
              <span>
                Final eligibility, award percentage, and seat allocation are determined solely by {scholarship.provider}.
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Linked Universities & Source */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
          Eligible Partner / Linked Universities ({linkedUnis.length})
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {linkedUnis.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => navigate('university-details', { universityId: u.id })}
              className="text-left p-3 rounded-lg border border-slate-200 hover:border-blue-800 transition-colors"
            >
              <p className="text-sm font-semibold text-slate-900">{u.shortName}</p>
              <p className="text-xs text-slate-500">
                {u.city}, {u.country} · {u.sector}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Source verification: {scholarship.verificationStatus} · Data Year {scholarship.dataYear} · Last verified {scholarship.lastVerifiedDate}
          </span>
          <a
            href={scholarship.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="text-blue-900 hover:underline font-medium inline-flex items-center gap-1"
          >
            <span>Official Source</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
