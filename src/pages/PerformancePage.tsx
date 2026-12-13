import React, { useMemo, useState } from 'react';
import { BarChart3, ExternalLink, Info, Users } from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { UNIVERSITY_STATS } from '../data/statistics';
import { formatCount, formatPercent } from '../utils/formatters';
import { VerificationText } from '../components/SharedUI';

export function PerformancePage() {
  const { navigate } = useUniPath();
  const [countryFilter, setCountryFilter] = useState('All');

  const statsMap = useMemo(
    () => Object.fromEntries(UNIVERSITY_STATS.map((s) => [s.universityId, s])),
    []
  );

  const rows = useMemo(() => {
    return UNIVERSITY_STATS.map((stat) => ({
      stat,
      university: UNIVERSITIES.find((u) => u.id === stat.universityId),
    }))
      .filter((r) => Boolean(r.university))
      .filter((r) => countryFilter === 'All' || r.university!.country === countryFilter);
  }, [countryFilter]);

  const capacityRows = useMemo(() => {
    return UNIVERSITIES.filter((u) => countryFilter === 'All' || u.country === countryFilter)
      .filter((u) => u.totalEnrollment !== null)
      .sort((a, b) => (b.totalEnrollment ?? 0) - (a.totalEnrollment ?? 0))
      .slice(0, 10);
  }, [countryFilter]);

  const maxEnrollment = useMemo(
    () => Math.max(1, ...capacityRows.map((u) => u.totalEnrollment ?? 0)),
    [capacityRows]
  );

  const countries = useMemo(
    () =>
      Array.from(
        new Set(
          UNIVERSITIES.map((u) => u.country)
        )
      ).sort(),
    []
  );

  const chartItems = useMemo(
    () =>
      rows
        .filter(
          (r) =>
            r.stat.graduationRatePercent !== null ||
            r.stat.retentionRatePercent !== null ||
            r.stat.employmentRate6MonthsPercent !== null
        )
        .slice(0, 8),
    [rows]
  );

  return (
    <div className="space-y-6">
      {/* Header & Integrity Notice */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              University Performance, Scale & Outcome Intelligence
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Verified graduation, retention, employment, enrollment scale, and faculty metrics with official sources and cohort context.
            </p>
          </div>
          <div className="shrink-0">
            <label htmlFor="perf-country" className="sr-only">
              Filter by country
            </label>
            <select
              id="perf-country"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium"
            >
              <option value="All">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 p-3.5 rounded-lg bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-950">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-800" aria-hidden="true" />
          <span>
            <strong>Strict Non-Fabrication Standard:</strong> UniPath never fabricates cohort percentages or derives failure rates by subtracting graduation rates from 100%. Metrics not publicly disclosed by an institution or national registry explicitly display <strong>"Not Disclosed"</strong>.
          </span>
        </div>
      </section>

      {/* Disclosed Graduation, Retention & Employment Outcomes */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-900" aria-hidden="true" />
              <span>Disclosed Graduation, Retention & 6-Month Outcomes (%)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Only institutions publishing verified cohort outcomes appear with bars; undisclosed figures remain "Not Disclosed".
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-blue-900 inline-block" aria-hidden="true" />
              Graduation
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-violet-600 inline-block" aria-hidden="true" />
              Retention
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" aria-hidden="true" />
              6m Employment
            </span>
          </div>
        </div>

        {chartItems.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">
            Official cohort graduation, retention, or 6-month graduate outcome percentages are currently <strong>Not Disclosed</strong> across the selected institutions in this country filter. See verified enrollment and faculty capacity below.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {chartItems.map(({ university, stat }) => (
              <div key={university!.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-3">
                  <button
                    type="button"
                    onClick={() =>
                      navigate('university-details', { universityId: university!.id })
                    }
                    className="text-xs font-bold text-slate-900 hover:text-blue-900 text-left"
                  >
                    {university!.shortName}
                  </button>
                  <p className="text-[11px] text-slate-500">
                    {stat.dataCategory} · {stat.dataYear}
                  </p>
                </div>
                <div className="md:col-span-9 space-y-1.5">
                  {[
                    { label: 'Graduation', val: stat.graduationRatePercent, color: 'bg-blue-900' },
                    { label: 'Retention', val: stat.retentionRatePercent, color: 'bg-violet-600' },
                    {
                      label: 'Employment',
                      val: stat.employmentRate6MonthsPercent,
                      color: 'bg-emerald-600',
                    },
                  ].map((metric) => (
                    <div key={metric.label} className="flex items-center gap-2 text-[11px]">
                      <span className="w-20 text-slate-500 shrink-0">{metric.label}</span>
                      {metric.val !== null ? (
                        <>
                          <div className="flex-1 h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                            <div
                              className={`h-full ${metric.color} rounded-xs`}
                              style={{ width: `${metric.val}%` }}
                            />
                          </div>
                          <span className="w-12 text-right font-mono font-semibold text-slate-800 tabular-nums">
                            {metric.val}%
                          </span>
                        </>
                      ) : (
                        <span className="font-mono text-slate-400">Not Disclosed</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Verified Institutional Enrollment & Faculty Capacity */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="pb-4 border-b border-slate-100">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-700" aria-hidden="true" />
            <span>Institutional Enrollment & Faculty Capacity (2025–2026)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Reported campus enrollment, student-to-faculty ratios, and verified faculty headcounts from university fact sheets.
          </p>
        </div>

        <div className="mt-5 space-y-3">
          {capacityRows.map((uni) => {
            const enroll = uni.totalEnrollment ?? 0;
            const widthPct = Math.max(4, Math.round((enroll / maxEnrollment) * 100));
            const st = statsMap[uni.id];
            return (
              <div key={uni.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs">
                <div className="md:col-span-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('university-details', { universityId: uni.id })}
                    className="font-semibold text-slate-900 hover:text-blue-900 text-left truncate"
                  >
                    {uni.shortName} ({uni.city})
                  </button>
                  <span className="font-mono text-[11px] text-slate-500 shrink-0">
                    Ratio {uni.studentFacultyRatio ?? 'Not Disclosed'}
                  </span>
                </div>
                <div className="md:col-span-5">
                  <div className="h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-violet-700 rounded-xs"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
                <div className="md:col-span-3 text-right font-mono text-slate-800 tabular-nums whitespace-nowrap">
                  {formatCount(uni.totalEnrollment)} students
                  {st?.facultyCount ? ` · ${formatCount(st.facultyCount)} fac` : ''}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Outcomes & Verification Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Institutional Metrics & Verification Registry
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-3 px-4 font-semibold">Institution</th>
                <th className="py-3 px-3 font-semibold text-right">Graduation</th>
                <th className="py-3 px-3 font-semibold text-right">Retention</th>
                <th className="py-3 px-3 font-semibold text-right">6m Employment</th>
                <th className="py-3 px-3 font-semibold text-right">Faculty</th>
                <th className="py-3 px-3 font-semibold text-right">PhD Faculty</th>
                <th className="py-3 px-3 font-semibold text-right">Satisfaction (/5)</th>
                <th className="py-3 px-4 font-semibold">Source & Cohort</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ university, stat }) => (
                <tr key={university!.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('university-details', { universityId: university!.id })
                      }
                      className="font-semibold text-slate-900 hover:text-blue-900 text-left block"
                    >
                      {university!.shortName}
                    </button>
                    <span className="text-[11px] text-slate-500">
                      {university!.city}, {university!.country}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                    {formatPercent(stat.graduationRatePercent)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                    {formatPercent(stat.retentionRatePercent)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900">
                    {formatPercent(stat.employmentRate6MonthsPercent)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {formatCount(stat.facultyCount)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {formatPercent(stat.phdFacultyPercent)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {stat.studentSatisfactionScore !== null
                      ? `${stat.studentSatisfactionScore.toFixed(1)}`
                      : 'Not Disclosed'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <VerificationText status={stat.verificationStatus} />
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600">{stat.dataYear}</span>
                      <a
                        href={stat.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-900 hover:underline inline-flex items-center gap-0.5"
                        aria-label={`Source for ${university!.shortName}`}
                      >
                        <span>Source</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                    {stat.cohortInfo && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{stat.cohortInfo}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
