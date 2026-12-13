import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitCompare,
  Info,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { SCHOLARSHIPS } from '../data/scholarships';
import { UNIVERSITY_STATS } from '../data/statistics';
import {
  AcademicField,
  CampusEnvironment,
  FitResult,
  FitTier,
  FitWeights,
  Sector,
  StudentProfile,
} from '../types/unipath';
import {
  calculateAcademicPercentage,
  DEFAULT_FIT_WEIGHTS,
  evaluateUniversityFit,
} from '../utils/fitEngine';
import { formatTuitionRange } from '../utils/formatters';

const ALL_FIELDS: AcademicField[] = [
  'Computer Science & IT',
  'Engineering & Technology',
  'Business & Economics',
  'Medicine & Health',
  'Social Sciences & Law',
  'Natural Sciences',
  'Architecture & Design',
];

const TIER_ORDER: FitTier[] = [
  'Strong Matches',
  'Possible Matches',
  'Ambitious Options',
  'Currently Ineligible',
];

export function FinderPage() {
  const {
    profile,
    fitWeights,
    updateProfile,
    updateFitWeights,
    compareIds,
    toggleCompareUniversity,
    navigate,
  } = useUniPath();

  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [weights, setWeights] = useState<FitWeights>(fitWeights);
  const [formError, setFormError] = useState<string | null>(null);
  const [showWeights, setShowWeights] = useState(false);

  const statsMap = useMemo(
    () => Object.fromEntries(UNIVERSITY_STATS.map((s) => [s.universityId, s])),
    []
  );

  const computedPercentage = useMemo(
    () => calculateAcademicPercentage(draft.obtainedMarks, draft.totalMarks),
    [draft.obtainedMarks, draft.totalMarks]
  );

  const activeProfile: StudentProfile = useMemo(
    () => ({
      ...draft,
      academicPercentage: computedPercentage ?? draft.academicPercentage,
    }),
    [draft, computedPercentage]
  );

  const groupedResults = useMemo(() => {
    const all: FitResult[] = UNIVERSITIES.map((u) =>
      evaluateUniversityFit(u, PROGRAMS, SCHOLARSHIPS, statsMap, activeProfile, weights)
    ).sort((a, b) => b.fitScore - a.fitScore);

    return TIER_ORDER.map((tier) => ({
      tier,
      items: all.filter((r) => r.tier === tier),
    }));
  }, [activeProfile, weights, statsMap]);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const pct = calculateAcademicPercentage(draft.obtainedMarks, draft.totalMarks);
    if (pct === null) {
      setFormError('Obtained marks must be between 0 and total marks (total marks > 0).');
      return;
    }
    if (!draft.desiredDegree.trim()) {
      setFormError('Please enter your desired degree (e.g., BS Computer Science).');
      return;
    }
    if (draft.annualBudgetPKR < 0) {
      setFormError('Annual budget cannot be negative.');
      return;
    }
    const nextProfile = { ...draft, academicPercentage: pct };
    setDraft(nextProfile);
    updateProfile(nextProfile);
    updateFitWeights(weights);
  };

  const toggleSubject = (field: AcademicField) => {
    setDraft((prev) => {
      const exists = prev.preferredSubjects.includes(field);
      return {
        ...prev,
        preferredSubjects: exists
          ? prev.preferredSubjects.filter((s) => s !== field)
          : [...prev.preferredSubjects, field],
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Mandatory Disclaimer */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-violet-700 font-semibold">
              Core Feature · 7-Factor Weighted Evaluation
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
              AI University Fit Engine
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Evaluate institutions against your academic percentage, historical merit estimates, tuition budget, and scholarship needs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowWeights((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Sliders className="w-4 h-4" aria-hidden="true" />
            <span>{showWeights ? 'Hide Factor Weights' : 'Customize Importance Weights'}</span>
          </button>
        </div>

        <div className="mt-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          <span>
            <strong>Important Notice:</strong> A University Fit Score (0–100) is an advisory recommendation score—<strong>NOT an admission probability or guarantee</strong>. Historical closing merit does not guarantee future admission, and sponsored listings never affect your score.
          </span>
        </div>
      </section>

      {/* Input Form */}
      <form
        onSubmit={handleCalculate}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        noValidate
      >
        {formError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="fit-prev-qual" className="block text-xs font-medium text-slate-700 mb-1">
              Previous Qualification
            </label>
            <input
              id="fit-prev-qual"
              type="text"
              value={draft.previousQualification}
              onChange={(e) => setDraft({ ...draft, previousQualification: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="fit-obtained" className="block text-xs font-medium text-slate-700 mb-1">
              Obtained Marks
            </label>
            <input
              id="fit-obtained"
              type="number"
              min={0}
              value={draft.obtainedMarks}
              onChange={(e) => setDraft({ ...draft, obtainedMarks: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="fit-total" className="block text-xs font-medium text-slate-700 mb-1">
              Total Marks
            </label>
            <input
              id="fit-total"
              type="number"
              min={1}
              value={draft.totalMarks}
              onChange={(e) => setDraft({ ...draft, totalMarks: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1">
              Calculated Percentage
            </span>
            <div className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-mono font-bold text-blue-900 tabular-nums">
              {computedPercentage !== null ? `${computedPercentage.toFixed(2)}%` : 'Invalid marks'}
            </div>
          </div>

          <div>
            <label htmlFor="fit-degree" className="block text-xs font-medium text-slate-700 mb-1">
              Desired Degree
            </label>
            <input
              id="fit-degree"
              type="text"
              value={draft.desiredDegree}
              onChange={(e) => setDraft({ ...draft, desiredDegree: e.target.value })}
              placeholder="e.g. BS Computer Science, BBA, MBBS"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="fit-cities" className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Cities (comma-separated)
            </label>
            <input
              id="fit-cities"
              type="text"
              value={draft.preferredCities.join(', ')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  preferredCities: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="Islamabad, Lahore"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="fit-countries" className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Countries (comma-separated)
            </label>
            <input
              id="fit-countries"
              type="text"
              value={draft.preferredCountries.join(', ')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  preferredCountries: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="Pakistan, Germany, Malaysia"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="fit-budget" className="block text-xs font-medium text-slate-700 mb-1">
              Annual Tuition Budget (PKR)
            </label>
            <input
              id="fit-budget"
              type="number"
              min={0}
              step={25000}
              value={draft.annualBudgetPKR}
              onChange={(e) => setDraft({ ...draft, annualBudgetPKR: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="fit-sector" className="block text-xs font-medium text-slate-700 mb-1">
              Public / Private Preference
            </label>
            <select
              id="fit-sector"
              value={draft.sectorPreference}
              onChange={(e) =>
                setDraft({ ...draft, sectorPreference: e.target.value as 'Any' | Sector })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="Any">Any Sector</option>
              <option value="Public">Public Only</option>
              <option value="Private">Private Only</option>
            </select>
          </div>

          <div>
            <label htmlFor="fit-env" className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Campus Environment
            </label>
            <select
              id="fit-env"
              value={draft.preferredEnvironment}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  preferredEnvironment: e.target.value as 'Any' | CampusEnvironment,
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="Any">Any Environment</option>
              <option value="Research-Intensive">Research-Intensive</option>
              <option value="Urban">Urban</option>
              <option value="Suburban">Suburban</option>
              <option value="Liberal Arts">Liberal Arts</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="fit-career" className="block text-xs font-medium text-slate-700 mb-1">
              Career Interests
            </label>
            <input
              id="fit-career"
              type="text"
              value={draft.careerInterests}
              onChange={(e) => setDraft({ ...draft, careerInterests: e.target.value })}
              placeholder="e.g. AI Engineering, Corporate Finance, Clinical Medicine"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        {/* Preferred Subjects */}
        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">
            Preferred Subject Fields
          </span>
          <div className="flex flex-wrap gap-2">
            {ALL_FIELDS.map((field) => {
              const selected = draft.preferredSubjects.includes(field);
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() => toggleSubject(field)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected
                      ? 'bg-blue-900 border-blue-900 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {field}
                </button>
              );
            })}
          </div>
        </div>

        {/* Factor Weights Customizer */}
        {showWeights && (
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Customize Fit Score Factor Importance
              </h2>
              <button
                type="button"
                onClick={() => setWeights(DEFAULT_FIT_WEIGHTS)}
                className="text-xs font-semibold text-blue-900 hover:underline"
              >
                Reset Default Weights
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(
                [
                  ['programMatch', 'Degree / Program Match'],
                  ['academicEligibility', 'Academic Eligibility'],
                  ['meritCompatibility', 'Historical Merit Fit'],
                  ['affordability', 'Budget Affordability'],
                  ['scholarshipSupport', 'Scholarship Support'],
                  ['locationPreference', 'City & Sector Match'],
                  ['accreditationOutcome', 'Accreditation & Outcomes'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <label htmlFor={`w-${key}`} className="font-medium text-slate-700">
                      {label}
                    </label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {weights[key]}
                    </span>
                  </div>
                  <input
                    id={`w-${key}`}
                    type="range"
                    min={0}
                    max={40}
                    value={weights[key]}
                    onChange={(e) =>
                      setWeights((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="w-full accent-blue-900"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.scholarshipRequired}
              onChange={(e) => setDraft({ ...draft, scholarshipRequired: e.target.checked })}
              className="rounded border-slate-300 text-blue-900"
            />
            <span>Prioritize universities with linked scholarships / financial aid</span>
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-sm font-semibold transition-colors"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Save Profile & Recalculate Fit</span>
          </button>
        </div>
      </form>

      {/* 4-Tier Grouped Recommendations */}
      <div className="space-y-8">
        {groupedResults.map(({ tier, items }) => (
          <section key={tier} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {tier}{' '}
                <span className="font-mono text-sm font-normal text-slate-500 tabular-nums">
                  ({items.length})
                </span>
              </h2>
            </div>

            {items.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">
                No institutions fell into {tier} under your current marks and criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {items.map((res) => {
                  const isCompared = compareIds.includes(res.university.id);
                  return (
                    <article
                      key={res.university.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`font-semibold inline-flex items-center gap-1 ${
                                  res.eligibilityStatus === 'Eligible'
                                    ? 'text-emerald-700'
                                    : res.eligibilityStatus === 'Ineligible'
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                                }`}
                              >
                                {res.eligibilityStatus === 'Eligible' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <Info className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                                {res.eligibilityStatus}
                              </span>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-slate-600">{res.affordabilityLabel}</span>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-slate-500">
                                {res.university.accreditationBodies.slice(0, 2).join(', ')}
                              </span>
                            </div>

                            <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                              {res.university.name}
                            </h3>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {res.primaryMatchProgram?.name ?? 'See university catalog'} ·{' '}
                              {res.university.city}, {res.university.country}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-mono text-xl font-bold text-violet-800 tabular-nums">
                              {res.fitScore}
                            </span>
                            <span className="font-mono text-xs text-slate-400">/100</span>
                            <p className="text-[11px] text-slate-500">Fit Score</p>
                          </div>
                        </div>

                        {/* Factor Progress Bar */}
                        <div className="mt-3 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              res.tier === 'Strong Matches'
                                ? 'bg-emerald-600'
                                : res.tier === 'Possible Matches'
                                ? 'bg-blue-800'
                                : res.tier === 'Ambitious Options'
                                ? 'bg-violet-700'
                                : 'bg-slate-400'
                            }`}
                            style={{ width: `${res.fitScore}%` }}
                          />
                        </div>

                        <ul className="mt-3 space-y-1 text-xs text-slate-600">
                          {res.reasons.map((reason, idx) => (
                            <li key={idx}>• {reason}</li>
                          ))}
                        </ul>

                        <p className="mt-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                          <strong>Merit check:</strong> {res.meritComparison}
                        </p>

                        {res.missingDataNotes.length > 0 && (
                          <p className="mt-2 text-[11px] text-amber-800">
                            Note: {res.missingDataNotes.join(' ')}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                        <span className="font-mono text-slate-600 tabular-nums">
                          {formatTuitionRange(
                            res.primaryMatchProgram?.annualTuitionPKR ??
                              res.university.tuitionAnnualMinPKR,
                            res.university.tuitionAnnualMaxPKR
                          )}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleCompareUniversity(res.university.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-medium ${
                              isCompared
                                ? 'border-blue-800 bg-blue-50 text-blue-900'
                                : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isCompared ? 'Compared' : 'Compare'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              navigate('university-details', { universityId: res.university.id })
                            }
                            className="px-3 py-1.5 rounded-lg bg-blue-900 text-white font-semibold hover:bg-blue-950"
                          >
                            Profile
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
