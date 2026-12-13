import React, { useMemo } from 'react';
import { ExternalLink, GitCompare, Navigation, Plus, Trash2 } from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { SCHOLARSHIPS } from '../data/scholarships';
import { UNIVERSITY_STATS } from '../data/statistics';
import { evaluateUniversityFit } from '../utils/fitEngine';
import { formatDeadline, formatPercent, formatPKR, formatTuitionRange } from '../utils/formatters';
import { AdmissionStatusText, UniversityMonogram } from '../components/SharedUI';

export function ComparePage() {
  const {
    compareIds,
    toggleCompareUniversity,
    clearCompare,
    profile,
    fitWeights,
    navigate,
  } = useUniPath();

  const statsMap = useMemo(
    () => Object.fromEntries(UNIVERSITY_STATS.map((s) => [s.universityId, s])),
    []
  );

  const selectedUnis = useMemo(
    () =>
      compareIds
        .map((id) => UNIVERSITIES.find((u) => u.id === id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    [compareIds]
  );

  const fitMap = useMemo(
    () =>
      Object.fromEntries(
        selectedUnis.map((u) => [
          u.id,
          evaluateUniversityFit(u, PROGRAMS, SCHOLARSHIPS, statsMap, profile, fitWeights),
        ])
      ),
    [selectedUnis, statsMap, profile, fitWeights]
  );

  const availableToAdd = useMemo(
    () => UNIVERSITIES.filter((u) => !compareIds.includes(u.id)),
    [compareIds]
  );

  const maxFee = useMemo(() => {
    const vals = selectedUnis
      .map((u) => u.tuitionAnnualMinPKR ?? 0)
      .filter((v) => v > 0);
    return vals.length > 0 ? Math.max(...vals) : 1;
  }, [selectedUnis]);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              University Comparison Tool
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Compare 2 to 4 universities side by side on fees, requirements, merit, accreditation, verified outcomes, and your Fit Score.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {compareIds.length < 4 && (
              <div className="flex items-center gap-2">
                <label htmlFor="add-compare-select" className="sr-only">
                  Add university to compare
                </label>
                <select
                  id="add-compare-select"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) {
                      toggleCompareUniversity(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
                >
                  <option value="">+ Add university ({compareIds.length}/4)</option>
                  {availableToAdd.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.shortName} — {u.city}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={clearCompare}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {selectedUnis.length < 2 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <GitCompare className="w-8 h-8 text-blue-900 mx-auto" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            Select at least 2 universities to compare
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
            Use the selector above or click Compare on any institution in the University Explorer.
          </p>
          <button
            type="button"
            onClick={() => navigate('explorer')}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Browse Universities</span>
          </button>
        </div>
      ) : (
        <>
          {/* Visual Comparison Chart */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Visual Cost & Fit Comparison
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compares your personalized Fit Score (0–100) and minimum estimated annual tuition (PKR).
            </p>
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold text-slate-700 mb-3">
                  Personal Fit Score (Higher = Better Fit for Your Profile)
                </h3>
                <div className="space-y-3">
                  {selectedUnis.map((u) => {
                    const fit = fitMap[u.id];
                    return (
                      <div key={u.id}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-slate-900">{u.shortName}</span>
                          <span className="font-mono font-bold text-violet-800 tabular-nums">
                            {fit.fitScore}/100
                          </span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-md overflow-hidden">
                          <div
                            className="h-full bg-violet-700 rounded-md"
                            style={{ width: `${fit.fitScore}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-700 mb-3">
                  Estimated Minimum Annual Tuition (PKR)
                </h3>
                <div className="space-y-3">
                  {selectedUnis.map((u) => {
                    const fee = u.tuitionAnnualMinPKR ?? 0;
                    const widthPct = maxFee > 0 ? Math.round((fee / maxFee) * 100) : 0;
                    return (
                      <div key={u.id}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-slate-900">{u.shortName}</span>
                          <span className="font-mono font-semibold text-blue-900 tabular-nums">
                            {u.tuitionAnnualMinPKR !== null
                              ? `PKR ${u.tuitionAnnualMinPKR.toLocaleString()}`
                              : 'Not Disclosed'}
                          </span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-md overflow-hidden">
                          <div
                            className="h-full bg-blue-900 rounded-md"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Side-by-Side Comparison Matrix */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="p-4 text-xs font-semibold text-slate-600 w-44">Criteria</th>
                    {selectedUnis.map((u) => (
                      <th key={u.id} className="p-4 min-w-[210px] align-top">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <UniversityMonogram university={u} size="sm" />
                            <div>
                              <button
                                type="button"
                                onClick={() =>
                                  navigate('university-details', { universityId: u.id })
                                }
                                className="font-display font-bold text-slate-900 hover:text-blue-900 text-left block"
                              >
                                {u.shortName}
                              </button>
                              <span className="text-xs font-normal text-slate-500">
                                {u.city}, {u.country}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleCompareUniversity(u.id)}
                            aria-label={`Remove ${u.shortName} from comparison`}
                            className="text-xs text-slate-400 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Your Fit Score</td>
                    {selectedUnis.map((u) => (
                      <td key={u.id} className="p-4 font-mono font-bold text-violet-800 tabular-nums">
                        {fitMap[u.id].fitScore}/100 ({fitMap[u.id].tier})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Sector & Campus</td>
                    {selectedUnis.map((u) => (
                      <td key={u.id} className="p-4 text-slate-700 space-y-1">
                        <p>
                          {u.sector} · {u.city}, {u.country}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px]">
                          <a
                            href={u.googleMapsDirectionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-900 font-medium hover:underline"
                          >
                            <Navigation className="w-3 h-3" aria-hidden="true" />
                            <span>Directions</span>
                          </a>
                          <a
                            href={u.admissionsWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-violet-800 font-medium hover:underline"
                          >
                            <span>Portal</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Fee Schedule (2025–2026)</td>
                    {selectedUnis.map((u) => (
                      <td key={u.id} className="p-4 font-mono text-slate-900 tabular-nums space-y-1">
                        <div>
                          {formatTuitionRange(
                            u.tuitionAnnualMinPKR,
                            u.tuitionAnnualMaxPKR,
                            u.tuitionCurrency,
                            u.tuitionOriginalMin,
                            u.tuitionOriginalMax
                          )}
                        </div>
                        <p className="font-sans text-[11px] text-slate-500">
                          Semester: {formatPKR(u.tuitionPerSemesterPKR)} · Admission Fee:{' '}
                          {formatPKR(u.admissionFeePKR)}
                        </p>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Admission Status</td>
                    {selectedUnis.map((u) => (
                      <td key={u.id} className="p-4">
                        <AdmissionStatusText status={u.admissionStatus} />
                        <p className="mt-1 font-mono text-slate-500 tabular-nums">
                          Deadline: {formatDeadline(u.applicationDeadline)}
                        </p>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Minimum Marks & Test</td>
                    {selectedUnis.map((u) => (
                      <td key={u.id} className="p-4 text-slate-700">
                        <span className="font-mono font-semibold tabular-nums">
                          {formatPercent(u.minRequiredPercentage)}
                        </span>
                        <p className="mt-1 text-slate-500">
                          {u.entryTestRequired ?? 'Not Disclosed'}
                        </p>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Historical Merit</td>
                    {selectedUnis.map((u) => (
                      <td key={u.id} className="p-4 text-slate-700">
                        {u.historicalClosingMerit[0]
                          ? `${u.historicalClosingMerit[0].programName}: ${
                              u.historicalClosingMerit[0].closingMeritPercent !== null
                                ? `${u.historicalClosingMerit[0].closingMeritPercent}% (${u.historicalClosingMerit[0].year})`
                                : 'Holistic / Not Disclosed'
                            }`
                          : 'Not Disclosed'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Degree Programs</td>
                    {selectedUnis.map((u) => {
                      const progs = PROGRAMS.filter((p) => p.universityId === u.id);
                      return (
                        <td key={u.id} className="p-4 text-slate-700">
                          {progs.map((p) => p.name).join(', ') || 'Not Disclosed'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Linked Scholarships</td>
                    {selectedUnis.map((u) => {
                      const sch = SCHOLARSHIPS.filter((s) =>
                        s.linkedUniversityIds.includes(u.id)
                      );
                      return (
                        <td key={u.id} className="p-4 text-slate-700">
                          {sch.length > 0
                            ? `${sch.length} option(s): ${sch.map((s) => s.name).slice(0, 2).join('; ')}`
                            : 'Check financial aid office'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Accreditation</td>
                    {selectedUnis.map((u) => (
                      <td key={u.id} className="p-4 text-slate-700">
                        {u.accreditationStatus} ({u.accreditationBodies.join(', ')})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Graduation / Employment</td>
                    {selectedUnis.map((u) => {
                      const st = statsMap[u.id];
                      return (
                        <td key={u.id} className="p-4 font-mono text-slate-700 tabular-nums">
                          Grad: {formatPercent(st?.graduationRatePercent)}
                          <br />
                          Emp (6m): {formatPercent(st?.employmentRate6MonthsPercent)}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-slate-700">Trade-offs & Considerations</td>
                    {selectedUnis.map((u) => {
                      const fit = fitMap[u.id];
                      const pro =
                        fit.affordabilityLabel === 'Within Budget'
                          ? 'Fits your annual budget'
                          : `${u.accreditationBodies[0] ?? 'Accredited'} recognition`;
                      const con =
                        fit.affordabilityLabel === 'Above Budget'
                          ? 'Tuition exceeds target budget without aid'
                          : u.entryTestRequired
                          ? `Requires ${u.entryTestRequired}`
                          : 'Limited merit cutoff transparency';
                      return (
                        <td key={u.id} className="p-4 text-slate-700 space-y-1">
                          <p className="text-emerald-800">+ {pro}</p>
                          <p className="text-amber-800">− {con}</p>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
              UniPath highlights institutional strengths and trade-offs objectively rather than declaring one university universally best. Choice depends on your degree goal, budget, and location needs.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
