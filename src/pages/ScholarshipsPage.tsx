import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Search,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { SCHOLARSHIPS } from '../data/scholarships';
import { DegreeLevel, ScholarshipCategory } from '../types/unipath';
import { matchScholarshipToProfile } from '../utils/scholarshipMatcher';
import { formatDeadline, formatPercent } from '../utils/formatters';
import { VerificationText } from '../components/SharedUI';

const CATEGORIES: Array<'All' | ScholarshipCategory> = [
  'All',
  'Merit-Based',
  'Need-Based',
  'Fully Funded',
  'Government',
  'University-Specific',
  'International',
  'Tuition Waiver',
  'Financial Assistance',
];

export function ScholarshipsPage() {
  const { profile, savedScholarshipIds, toggleSaveScholarship, navigate } = useUniPath();

  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('All');
  const [degree, setDegree] = useState<'All' | DegreeLevel>('All');
  const [category, setCategory] = useState<'All' | ScholarshipCategory>('All');
  const [onlyMatching, setOnlyMatching] = useState(false);

  const countries = useMemo(
    () => Array.from(new Set(SCHOLARSHIPS.map((s) => s.country))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHOLARSHIPS.map((s) => matchScholarshipToProfile(s, profile)).filter((item) => {
      const s = item.scholarship;
      if (q) {
        const hit =
          s.name.toLowerCase().includes(q) ||
          s.provider.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          s.financialCoverageSummary.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (country !== 'All' && s.country !== country) return false;
      if (degree !== 'All' && !s.degreeLevels.includes(degree)) return false;
      if (category !== 'All' && s.category !== category) return false;
      if (onlyMatching && item.matchStatus === 'Criteria Not Met') return false;
      return true;
    });
  }, [query, country, degree, category, onlyMatching, profile]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Scholarship Intelligence Explorer
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Compare merit, need-based, government, university-specific, and international scholarships against your {profile.academicPercentage.toFixed(1)}% academic profile.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-violet-300 bg-violet-50 text-xs font-semibold text-violet-900 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={onlyMatching}
              onChange={(e) => setOnlyMatching(e.target.checked)}
              className="rounded border-violet-400 text-violet-700"
            />
            <span>Match to My Profile ({profile.academicPercentage.toFixed(1)}%)</span>
          </label>
        </div>

        <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          <span>
            UniPath never guarantees scholarship selection. Matching compares your profile against published demonstration criteria; final eligibility is always determined by the official scholarship provider.
          </span>
        </div>

        {/* Category Tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-blue-900 border-blue-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Filter Row */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="sch-search" className="sr-only">
              Search scholarships
            </label>
            <input
              id="sch-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scholarship name, provider, or coverage..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="sch-country" className="sr-only">
              Filter by country
            </label>
            <select
              id="sch-country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="All">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sch-degree" className="sr-only">
              Filter by degree level
            </label>
            <select
              id="sch-degree"
              value={degree}
              onChange={(e) => setDegree(e.target.value as 'All' | DegreeLevel)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="All">All Degree Levels</option>
              <option value="Bachelor">Bachelor / Undergraduate</option>
              <option value="Master">Master</option>
              <option value="PhD">PhD</option>
            </select>
          </div>
        </div>
      </section>

      {/* Results Count */}
      <p className="text-sm text-slate-600">
        Showing <span className="font-mono font-semibold text-slate-900 tabular-nums">{filtered.length}</span> scholarships
      </p>

      {/* Scholarship Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h2 className="font-display text-lg font-bold text-slate-900">
            No scholarships match your current filters
          </h2>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCountry('All');
              setDegree('All');
              setCategory('All');
              setOnlyMatching(false);
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold"
          >
            Reset Scholarship Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map(({ scholarship: s, matchStatus, matchReasons, cautions }) => {
            const isSaved = savedScholarshipIds.includes(s.id);
            return (
              <article
                key={s.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-violet-800">{s.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{s.country}</span>
                      <span aria-hidden="true">·</span>
                      <span>{s.degreeLevels.join(' / ')}</span>
                    </div>
                    <VerificationText status={s.verificationStatus} />
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold text-slate-900 leading-snug">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('scholarship-details', { scholarshipId: s.id })
                      }
                      className="text-left hover:text-blue-900"
                    >
                      {s.name}
                    </button>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{s.provider}</p>

                  <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                    {s.financialCoverageSummary}
                  </p>

                  {/* Coverage Matrix Inline */}
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>Tuition: {s.coversTuition ? 'Yes' : 'No'}</span>
                    <span>Housing: {s.coversAccommodation ? 'Yes' : 'No'}</span>
                    <span>Travel: {s.coversTravel ? 'Yes' : 'No'}</span>
                    <span>Stipend: {s.coversStipend ? 'Yes' : 'No'}</span>
                  </div>

                  {/* Profile Match Feedback */}
                  <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <p
                      className={`font-semibold inline-flex items-center gap-1.5 ${
                        matchStatus === 'Potentially Eligible'
                          ? 'text-emerald-700'
                          : matchStatus === 'Check Additional Criteria'
                          ? 'text-blue-900'
                          : 'text-red-700'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Profile Match: {matchStatus}</span>
                    </p>
                    {matchReasons[0] && <p className="text-slate-600">• {matchReasons[0]}</p>}
                    {cautions[0] && <p className="text-amber-800">• {cautions[0]}</p>}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                  <div className="font-mono text-slate-600 tabular-nums">
                    Min: {formatPercent(s.minPercentageRequired)} · Deadline:{' '}
                    {formatDeadline(s.deadline)}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSaveScholarship(s.id)}
                      aria-label={isSaved ? `Unsave ${s.name}` : `Save ${s.name}`}
                      className={`p-2 rounded-lg border ${
                        isSaved
                          ? 'border-violet-600 bg-violet-50 text-violet-800'
                          : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('scholarship-details', { scholarshipId: s.id })
                      }
                      className="px-3.5 py-2 rounded-lg bg-blue-900 text-white font-semibold hover:bg-blue-950 inline-flex items-center gap-1"
                    >
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View Details</span>
                    </button>
                    <a
                      href={s.officialLink}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open official link for ${s.name}`}
                      className="p-2 rounded-lg border border-slate-300 text-slate-600 hover:text-blue-900"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
