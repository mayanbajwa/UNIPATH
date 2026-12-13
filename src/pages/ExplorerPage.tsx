import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  GitCompare,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { SCHOLARSHIPS } from '../data/scholarships';
import { AcademicField, AdmissionStatus, Sector } from '../types/unipath';
import {
  DEFAULT_DIRECTORY_FILTERS,
  DirectoryFilters,
  filterUniversities,
} from '../utils/filters';
import { formatDeadline, formatPercent, formatTuitionRange } from '../utils/formatters';
import {
  AdmissionStatusText,
  UniversityMonogram,
  UniversityVisual,
  VerificationText,
} from '../components/SharedUI';

const FIELDS: AcademicField[] = [
  'Computer Science & IT',
  'Engineering & Technology',
  'Business & Economics',
  'Medicine & Health',
  'Social Sciences & Law',
  'Natural Sciences',
  'Architecture & Design',
];

export function ExplorerPage() {
  const {
    initialExplorerQuery,
    savedUniversityIds,
    compareIds,
    toggleSaveUniversity,
    toggleCompareUniversity,
    navigate,
  } = useUniPath();

  const [searchQuery, setSearchQuery] = useState(initialExplorerQuery);
  const [filters, setFilters] = useState<DirectoryFilters>(DEFAULT_DIRECTORY_FILTERS);
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    if (initialExplorerQuery) {
      setSearchQuery(initialExplorerQuery);
    }
  }, [initialExplorerQuery]);

  const countries = useMemo(
    () => Array.from(new Set(UNIVERSITIES.map((u) => u.country))).sort(),
    []
  );

  const cities = useMemo(() => {
    const base =
      filters.country === 'All'
        ? UNIVERSITIES
        : UNIVERSITIES.filter((u) => u.country === filters.country);
    return Array.from(new Set(base.map((u) => u.city))).sort();
  }, [filters.country]);

  const results = useMemo(
    () => filterUniversities(UNIVERSITIES, PROGRAMS, SCHOLARSHIPS, searchQuery, filters),
    [searchQuery, filters]
  );

  const handleReset = () => {
    setSearchQuery('');
    setFilters(DEFAULT_DIRECTORY_FILTERS);
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              University Discovery Directory
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Explore {UNIVERSITIES.length} Pakistani and international universities with 2025–2026 fee schedules, campus Google Maps directions, and official admission portal links.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-4 relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="explorer-search" className="sr-only">
            Search by university name, program, city, country, or subject
          </label>
          <input
            id="explorer-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by university name, degree program (e.g. Computer Science), city, country, or subject..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15"
          />
        </div>

        {/* 10 Filters Grid */}
        {showFilters && (
          <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div>
              <label htmlFor="f-country" className="block text-xs font-medium text-slate-600 mb-1">
                Country
              </label>
              <select
                id="f-country"
                value={filters.country}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, country: e.target.value, city: 'All' }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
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
              <label htmlFor="f-city" className="block text-xs font-medium text-slate-600 mb-1">
                City
              </label>
              <select
                id="f-city"
                value={filters.city}
                onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-sector" className="block text-xs font-medium text-slate-600 mb-1">
                Sector
              </label>
              <select
                id="f-sector"
                value={filters.sector}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, sector: e.target.value as 'All' | Sector }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="All">Public & Private</option>
                <option value="Public">Public</option>
                <option value="Private">Private</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-field" className="block text-xs font-medium text-slate-600 mb-1">
                Subject / Field
              </label>
              <select
                id="f-field"
                value={filters.field}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    field: e.target.value as 'All' | AcademicField,
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="All">All Subjects</option>
                {FIELDS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="f-program" className="block text-xs font-medium text-slate-600 mb-1">
                Degree Program
              </label>
              <input
                id="f-program"
                type="text"
                value={filters.degreeProgram}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, degreeProgram: e.target.value }))
                }
                placeholder="e.g. BBA, MBBS, AI"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="f-tuition" className="block text-xs font-medium text-slate-600 mb-1">
                Max Annual Tuition
              </label>
              <select
                id="f-tuition"
                value={filters.maxTuitionPKR ?? ''}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxTuitionPKR: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="">Any Budget</option>
                <option value="150000">Up to PKR 150,000</option>
                <option value="350000">Up to PKR 350,000</option>
                <option value="500000">Up to PKR 500,000</option>
                <option value="1000000">Up to PKR 1,000,000</option>
                <option value="2000000">Up to PKR 2,000,000</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-status" className="block text-xs font-medium text-slate-600 mb-1">
                Admission Status
              </label>
              <select
                id="f-status"
                value={filters.admissionStatus}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    admissionStatus: e.target.value as 'All' | AdmissionStatus,
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Closed">Closed</option>
                <option value="Not Verified">Not Verified</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-minmarks" className="block text-xs font-medium text-slate-600 mb-1">
                Min Academic Requirement
              </label>
              <select
                id="f-minmarks"
                value={filters.maxMinPercentage ?? ''}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    maxMinPercentage: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="">Any Requirement</option>
                <option value="50">50% or lower</option>
                <option value="60">60% or lower</option>
                <option value="70">70% or lower</option>
                <option value="80">80% or lower</option>
              </select>
            </div>

            <div>
              <label htmlFor="f-accred" className="block text-xs font-medium text-slate-600 mb-1">
                Accreditation Status
              </label>
              <select
                id="f-accred"
                value={filters.accreditationStatus}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    accreditationStatus: e.target.value as DirectoryFilters['accreditationStatus'],
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              >
                <option value="All">All Accredited / Recognized</option>
                <option value="Accredited">Accredited</option>
                <option value="Recognized">Recognized</option>
              </select>
            </div>

            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.scholarshipAvailableOnly}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      scholarshipAvailableOnly: e.target.checked,
                    }))
                  }
                  className="rounded border-slate-300 text-blue-900 focus:ring-blue-800"
                />
                <span>Has linked scholarships</span>
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>
          Showing <span className="font-mono font-semibold text-slate-900 tabular-nums">{results.length}</span> universities
        </p>
        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={() => navigate('compare')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-700 text-white text-xs font-semibold hover:bg-violet-800"
          >
            <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Compare Selected ({compareIds.length}/4)</span>
          </button>
        )}
      </div>

      {/* Results Grid or Empty State */}
      {results.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <h2 className="font-display text-lg font-bold text-slate-900">
            No universities match these filters
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Try widening your tuition ceiling, clearing the city filter, or resetting all directory filters.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-950"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {results.map((uni) => {
            const uniPrograms = PROGRAMS.filter((p) => p.universityId === uni.id);
            const uniScholarships = SCHOLARSHIPS.filter((s) =>
              s.linkedUniversityIds.includes(uni.id)
            );
            const isSaved = savedUniversityIds.includes(uni.id);
            const isCompared = compareIds.includes(uni.id);

            return (
              <article
                key={uni.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <UniversityVisual university={uni} aspect="h-36" />

                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <UniversityMonogram university={uni} size="sm" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{uni.sector}</span>
                          <span aria-hidden="true">·</span>
                          <a
                            href={uni.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 hover:text-blue-900 hover:underline"
                          >
                            <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>
                              {uni.city}, {uni.country}
                            </span>
                          </a>
                          {uni.isSponsored && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-amber-700">
                                Sponsored Placement
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1 font-display text-base font-bold text-slate-900 leading-snug">
                          <button
                            type="button"
                            onClick={() =>
                              navigate('university-details', { universityId: uni.id })
                            }
                            className="text-left hover:text-blue-900 transition-colors"
                          >
                            {uni.name}
                          </button>
                        </h2>
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 text-[11px] text-slate-500 truncate" title={uni.campusAddress}>
                    {uni.campusAddress}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <AdmissionStatusText status={uni.admissionStatus} />
                    <VerificationText status={uni.verificationStatus} />
                  </div>

                  <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {uni.description}
                  </p>

                  <dl className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-slate-500">Est. Annual Tuition</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                        {formatTuitionRange(
                          uni.tuitionAnnualMinPKR,
                          uni.tuitionAnnualMaxPKR,
                          uni.tuitionCurrency,
                          uni.tuitionOriginalMin,
                          uni.tuitionOriginalMax
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Min Baseline / Deadline</dt>
                      <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                        {formatPercent(uni.minRequiredPercentage)} · {formatDeadline(uni.applicationDeadline)}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-3 text-xs text-slate-500 truncate">
                    Programs: {uniPrograms.map((p) => p.name).join(', ') || 'See portal'} ·{' '}
                    {uniScholarships.length} scholarship(s)
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <a
                      href={uni.googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-blue-900 hover:underline"
                    >
                      <Navigation className="w-3 h-3" aria-hidden="true" />
                      <span>Directions</span>
                    </a>
                    <a
                      href={uni.admissionsWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-violet-800 hover:underline"
                    >
                      <span>Admissions Portal</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('university-details', { universityId: uni.id })}
                    className="flex-1 py-2 px-3 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold transition-colors"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaveUniversity(uni.id)}
                    aria-label={isSaved ? `Unsave ${uni.shortName}` : `Save ${uni.shortName}`}
                    className={`p-2 rounded-lg border text-xs font-medium transition-colors ${
                      isSaved
                        ? 'border-violet-600 bg-violet-50 text-violet-800'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompareUniversity(uni.id)}
                    aria-label={
                      isCompared
                        ? `Remove ${uni.shortName} from comparison`
                        : `Add ${uni.shortName} to comparison`
                    }
                    className={`p-2 rounded-lg border text-xs font-medium transition-colors ${
                      isCompared
                        ? 'border-blue-800 bg-blue-50 text-blue-900'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <GitCompare className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
