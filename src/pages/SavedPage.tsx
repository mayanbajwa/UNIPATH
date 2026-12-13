import React, { useMemo } from 'react';
import { Award, Bookmark, GitCompare, MapPin, Trash2 } from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { SCHOLARSHIPS } from '../data/scholarships';
import { formatDeadline, formatTuitionRange } from '../utils/formatters';
import { AdmissionStatusText } from '../components/SharedUI';

export function SavedPage() {
  const {
    savedUniversityIds,
    savedScholarshipIds,
    toggleSaveUniversity,
    toggleSaveScholarship,
    toggleCompareUniversity,
    compareIds,
    navigate,
  } = useUniPath();

  const savedUnis = useMemo(
    () => UNIVERSITIES.filter((u) => savedUniversityIds.includes(u.id)),
    [savedUniversityIds]
  );

  const savedScholarships = useMemo(
    () => SCHOLARSHIPS.filter((s) => savedScholarshipIds.includes(s.id)),
    [savedScholarshipIds]
  );

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Saved Universities & Scholarships
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Your shortlisted institutions and funding opportunities, persisted automatically in browser storage.
        </p>
      </div>

      {/* Saved Universities */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-blue-900" aria-hidden="true" />
            <span>Saved Universities ({savedUnis.length})</span>
          </h2>
          <button
            type="button"
            onClick={() => navigate('explorer')}
            className="text-xs font-semibold text-blue-900 hover:underline"
          >
            Browse Explorer →
          </button>
        </div>

        {savedUnis.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            No saved universities yet. Bookmark any university in the Explorer to shortlist it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedUnis.map((u) => {
              const isCompared = compareIds.includes(u.id);
              return (
                <article
                  key={u.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <AdmissionStatusText status={u.admissionStatus} />
                      <button
                        type="button"
                        onClick={() => toggleSaveUniversity(u.id)}
                        aria-label={`Remove ${u.shortName} from saved`}
                        className="p-1 text-slate-400 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                      {u.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      {u.city}, {u.country} · {u.sector}
                    </p>
                    <p className="mt-2 font-mono text-xs text-slate-700 tabular-nums">
                      {formatTuitionRange(u.tuitionAnnualMinPKR, u.tuitionAnnualMaxPKR)}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('university-details', { universityId: u.id })
                      }
                      className="flex-1 py-2 px-3 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-950"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompareUniversity(u.id)}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 ${
                        isCompared
                          ? 'border-blue-800 bg-blue-50 text-blue-900'
                          : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isCompared ? 'Compared' : 'Compare'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Saved Scholarships */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-violet-700" aria-hidden="true" />
            <span>Saved Scholarships ({savedScholarships.length})</span>
          </h2>
          <button
            type="button"
            onClick={() => navigate('scholarships')}
            className="text-xs font-semibold text-blue-900 hover:underline"
          >
            Browse Scholarships →
          </button>
        </div>

        {savedScholarships.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            No saved scholarships yet. Bookmark scholarships in the Scholarship Explorer.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedScholarships.map((s) => (
              <article
                key={s.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-violet-800">
                      {s.category} · {s.country}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSaveScholarship(s.id)}
                      aria-label={`Remove ${s.name} from saved`}
                      className="p-1 text-slate-400 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                    {s.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{s.provider}</p>
                  <p className="mt-2 text-xs text-slate-700">{s.financialCoverageSummary}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500 tabular-nums">
                    Deadline: {formatDeadline(s.deadline)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('scholarship-details', { scholarshipId: s.id })
                    }
                    className="font-semibold text-blue-900 hover:underline"
                  >
                    View Details →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
