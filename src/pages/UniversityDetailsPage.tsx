import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  CalendarPlus,
  ExternalLink,
  GitCompare,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { SCHOLARSHIPS } from '../data/scholarships';
import { UNIVERSITY_STATS } from '../data/statistics';
import {
  formatCount,
  formatDeadline,
  formatPercent,
  formatPKR,
  formatTuitionRange,
} from '../utils/formatters';
import {
  AdmissionStatusText,
  UniversityVisual,
  VerificationText,
} from '../components/SharedUI';

export function UniversityDetailsPage() {
  const {
    selectedUniversityId,
    savedUniversityIds,
    compareIds,
    applications,
    toggleSaveUniversity,
    toggleCompareUniversity,
    recordRecentlyViewed,
    addApplication,
    navigate,
  } = useUniPath();

  const university = useMemo(
    () => UNIVERSITIES.find((u) => u.id === selectedUniversityId) ?? UNIVERSITIES[0],
    [selectedUniversityId]
  );

  const uniPrograms = useMemo(
    () => PROGRAMS.filter((p) => p.universityId === university.id),
    [university.id]
  );

  const uniScholarships = useMemo(
    () => SCHOLARSHIPS.filter((s) => s.linkedUniversityIds.includes(university.id)),
    [university.id]
  );

  const uniStats = useMemo(
    () => UNIVERSITY_STATS.find((s) => s.universityId === university.id),
    [university.id]
  );

  const [selectedProgramName, setSelectedProgramName] = useState(
    uniPrograms[0]?.name ?? 'General Undergraduate Application'
  );

  useEffect(() => {
    recordRecentlyViewed(university.id);
    setSelectedProgramName(uniPrograms[0]?.name ?? 'General Undergraduate Application');
  }, [university.id]);

  const isSaved = savedUniversityIds.includes(university.id);
  const isCompared = compareIds.includes(university.id);
  const isTracked = applications.some((a) => a.universityId === university.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('explorer')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to University Explorer</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleSaveUniversity(university.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              isSaved
                ? 'border-violet-700 bg-violet-50 text-violet-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save University'}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleCompareUniversity(university.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              isCompared
                ? 'border-blue-800 bg-blue-50 text-blue-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isCompared ? 'In Comparison' : 'Add to Compare'}</span>
          </button>
        </div>
      </div>

      {/* Hero Profile Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <UniversityVisual university={university} aspect="h-56 sm:h-64" />
            {university.campusImage && university.campusImageAttribution && (
              <p className="mt-2 text-[11px] text-slate-500">
                Photo: {university.campusImageAttribution}
              </p>
            )}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <p className="font-semibold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-blue-900 shrink-0" aria-hidden="true" />
              <span>Campus Location</span>
            </p>
            <a
              href={university.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-slate-600 hover:text-blue-900 hover:underline"
            >
              {university.campusAddress}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <AdmissionStatusText status={university.admissionStatus} />
              <span aria-hidden="true" className="text-slate-300">·</span>
              <VerificationText status={university.verificationStatus} />
              {university.isSponsored && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-xs font-semibold text-amber-700">
                    Sponsored Placement (Does not affect Fit Score)
                  </span>
                </>
              )}
            </div>

            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {university.name}
            </h1>

            <p className="mt-1.5 text-sm text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
              <a
                href={university.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-900 hover:underline font-medium"
              >
                <MapPin className="w-4 h-4 text-blue-900" aria-hidden="true" />
                <span>
                  {university.city}, {university.provinceOrState}, {university.country}
                </span>
              </a>
              <span aria-hidden="true">·</span>
              <span>{university.sector} Sector</span>
              <span aria-hidden="true">·</span>
              <span>Est. {university.establishedYear}</span>
            </p>

            <p className="mt-4 text-sm text-slate-700 leading-relaxed">{university.description}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={university.admissionsWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold transition-colors"
              >
                <span>Official Admissions Portal</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href={university.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-950 text-xs font-semibold transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Google Maps Directions</span>
              </a>
              <a
                href={university.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Official Website</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{university.contactEmail ?? 'Not Disclosed'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-mono">
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{university.contactPhone ?? 'Not Disclosed'}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Key Admission & Cost Facts + Track Action */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
              Admissions, Institutional Scale & Accreditation Overview
            </h2>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Estimated Annual Tuition</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatTuitionRange(
                    university.tuitionAnnualMinPKR,
                    university.tuitionAnnualMaxPKR,
                    university.tuitionCurrency,
                    university.tuitionOriginalMin,
                    university.tuitionOriginalMax
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Application Deadline</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatDeadline(university.applicationDeadline)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Minimum Academic Baseline</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPercent(university.minRequiredPercentage)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Entry Test / Evaluation</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {university.entryTestRequired ?? 'Not Disclosed'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Total Enrollment</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatCount(university.totalEnrollment)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Student-to-Faculty Ratio</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {university.studentFacultyRatio ?? 'Not Disclosed'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Acceptance Rate</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPercent(university.acceptanceRatePercent)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Campus Environment</dt>
                <dd className="mt-1 font-medium text-slate-900">{university.campusEnvironment}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Accreditation & Councils</dt>
                <dd className="mt-1 font-medium text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>
                    {university.accreditationStatus} · {university.accreditationBodies.join(', ')}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">
              {university.dataYear} Official Fee Schedule Breakdown
            </h3>
            <dl className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">Billing Model</dt>
                <dd className="mt-1 font-semibold text-slate-900">{university.feeBillingModel}</dd>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">Per Semester Tuition</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPKR(university.tuitionPerSemesterPKR)}
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">Per Credit Hour</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPKR(university.tuitionPerCreditHourPKR)}
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">One-Time Admission Fee</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPKR(university.admissionFeePKR)}
                </dd>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <dt className="text-slate-500">Security Deposit</dt>
                <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                  {formatPKR(university.securityDepositPKR)}
                </dd>
              </div>
            </dl>
            <p className="mt-2.5 text-xs text-slate-600">{university.feeScheduleNote}</p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-700">Faculties & Schools</h3>
            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 list-disc list-inside">
              {university.faculties.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Add to Admission Tracker Box */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <CalendarPlus className="w-4 h-4 text-blue-900" aria-hidden="true" />
              <span>Track Application</span>
            </h2>
            <p className="mt-1.5 text-xs text-slate-600">
              Add this institution to your Admission Tracker with a document checklist and deadline reminder.
            </p>
            <div className="mt-4">
              <label htmlFor="track-prog-select" className="block text-xs font-medium text-slate-700 mb-1">
                Target Program
              </label>
              <select
                id="track-prog-select"
                value={selectedProgramName}
                onChange={(e) => setSelectedProgramName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
              >
                {uniPrograms.length > 0 ? (
                  uniPrograms.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))
                ) : (
                  <option value="General Application">General Application</option>
                )}
              </select>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={() =>
                addApplication(
                  university.id,
                  selectedProgramName,
                  university.applicationDeadline ?? '2027-03-01'
                )
              }
              className="w-full py-2.5 px-4 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold transition-colors"
            >
              {isTracked ? 'Track Another Program' : 'Add to Admission Tracker'}
            </button>
            {isTracked && (
              <button
                type="button"
                onClick={() => navigate('tracker')}
                className="w-full py-2 px-4 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
              >
                Open Admission Tracker
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Degree Programs Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
          Available Degree Programs ({uniPrograms.length})
        </h2>
        {uniPrograms.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">
            Not Disclosed in local summary; check the official admissions portal.
          </p>
        ) : (
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Program</th>
                  <th className="py-2.5 px-3 font-medium">Level</th>
                  <th className="py-2.5 px-3 font-medium">Field</th>
                  <th className="py-2.5 px-3 font-medium text-right">Duration</th>
                  <th className="py-2.5 px-3 font-medium text-right">Min Marks</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Est. Annual Tuition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {uniPrograms.map((prog) => (
                  <tr key={prog.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-semibold text-slate-900">{prog.name}</td>
                    <td className="py-3 px-3 text-slate-600">{prog.degreeLevel}</td>
                    <td className="py-3 px-3 text-slate-600">{prog.field}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {prog.durationYears} yrs
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatPercent(prog.minPercentage)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums text-slate-900">
                      {formatPKR(prog.annualTuitionPKR)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Historical Closing Merit & Performance Outcomes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Historical Closing Merit
          </h2>
          {university.historicalClosingMerit.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">
              Not Disclosed. Official closing merit cutoffs are not publicly released for this institution.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {university.historicalClosingMerit.map((m) => (
                <div key={m.programName} className="pb-3 border-b border-slate-100 last:border-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900">{m.programName}</p>
                    <span className="font-mono text-sm font-bold text-blue-900 tabular-nums">
                      {m.closingMeritPercent !== null ? `${m.closingMeritPercent}% (${m.year})` : 'Holistic / Not Disclosed'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{m.note}</p>
                </div>
              ))}
              <p className="text-[11px] text-slate-500 pt-1">
                Notice: Historical closing merit does not guarantee future admission.
              </p>
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Outcome & Performance Indicators
          </h2>
          {!uniStats ? (
            <p className="py-4 text-sm text-slate-500">
              Not Disclosed. Verified graduation, retention, and employment metrics have not been publicly disclosed by this institution.
            </p>
          ) : (
            <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Graduation Rate</dt>
                <dd className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                  {formatPercent(uniStats.graduationRatePercent)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Retention Rate</dt>
                <dd className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                  {formatPercent(uniStats.retentionRatePercent)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">6-Month Employment Rate</dt>
                <dd className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                  {formatPercent(uniStats.employmentRate6MonthsPercent)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">PhD Faculty Share</dt>
                <dd className="mt-1 font-mono font-bold text-slate-900 tabular-nums">
                  {formatPercent(uniStats.phdFacultyPercent)}
                </dd>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                Source: {uniStats.dataCategory} ({uniStats.dataYear}) · Verified{' '}
                {uniStats.lastVerifiedDate}
              </div>
            </dl>
          )}
        </section>
      </div>

      {/* Linked Scholarships & Data Source Attribution */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-violet-700" aria-hidden="true" />
            <span>Linked Scholarships & Financial Aid ({uniScholarships.length})</span>
          </h2>
          <button
            type="button"
            onClick={() => navigate('scholarships')}
            className="text-xs font-semibold text-blue-900 hover:underline"
          >
            Open Scholarship Explorer
          </button>
        </div>

        {uniScholarships.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">
            No linked scholarships recorded in the current dataset; consult the university financial aid office.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            {uniScholarships.map((s) => (
              <div key={s.id} className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-violet-700 font-semibold">{s.category}</p>
                  <h3 className="mt-0.5 font-display font-bold text-sm text-slate-900">{s.name}</h3>
                  <p className="mt-1 text-xs text-slate-600">{s.financialCoverageSummary}</p>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500">
                    Deadline: {formatDeadline(s.deadline)}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('scholarship-details', { scholarshipId: s.id })}
                    className="font-semibold text-blue-900 hover:underline"
                  >
                    Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Record Status: <strong>{university.verificationStatus}</strong> · Data Year:{' '}
            {university.dataYear} · Last Checked: {university.lastVerifiedDate}
          </span>
          <a
            href={university.dataSourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-blue-900 hover:underline font-medium"
          >
            <span>Source Reference</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
