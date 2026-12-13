import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  Bookmark,
  Bot,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { SCHOLARSHIPS } from '../data/scholarships';
import { UNIVERSITY_STATS } from '../data/statistics';
import { evaluateUniversityFit } from '../utils/fitEngine';
import { matchScholarshipToProfile } from '../utils/scholarshipMatcher';
import { daysUntil, formatDeadline, formatTuitionRange } from '../utils/formatters';
import { AdmissionStatusText, UniversityMonogram, VerificationText } from '../components/SharedUI';

export function DashboardPage() {
  const {
    profile,
    fitWeights,
    savedUniversityIds,
    savedScholarshipIds,
    recentlyViewedIds,
    applications,
    navigate,
  } = useUniPath();

  const statsMap = useMemo(
    () => Object.fromEntries(UNIVERSITY_STATS.map((s) => [s.universityId, s])),
    []
  );

  const fitRecommendations = useMemo(() => {
    return UNIVERSITIES.map((u) =>
      evaluateUniversityFit(u, PROGRAMS, SCHOLARSHIPS, statsMap, profile, fitWeights)
    )
      .filter((r) => r.tier !== 'Currently Ineligible')
      .sort((a, b) => b.fitScore - a.fitScore)
      .slice(0, 4);
  }, [profile, fitWeights, statsMap]);

  const openAdmissions = useMemo(
    () => UNIVERSITIES.filter((u) => u.admissionStatus === 'Open').slice(0, 4),
    []
  );

  const upcomingDeadlines = useMemo(() => {
    const uniDeadlines = UNIVERSITIES.filter((u) => u.applicationDeadline !== null).map((u) => ({
      id: u.id,
      title: u.shortName,
      subtitle: `${u.city} · Institutional Intake`,
      date: u.applicationDeadline!,
      kind: 'university' as const,
      targetId: u.id,
    }));
    const personalDeadlines = applications
      .filter((a) => a.personalDeadline)
      .map((a) => {
        const uni = UNIVERSITIES.find((u) => u.id === a.universityId);
        return {
          id: a.id,
          title: `${uni?.shortName ?? 'University'} — ${a.programName}`,
          subtitle: `Personal Tracker · ${a.status}`,
          date: a.personalDeadline,
          kind: 'tracker' as const,
          targetId: a.universityId,
        };
      });
    return [...personalDeadlines, ...uniDeadlines]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 5);
  }, [applications]);

  const matchingScholarships = useMemo(() => {
    return SCHOLARSHIPS.map((s) => matchScholarshipToProfile(s, profile))
      .filter((m) => m.matchStatus !== 'Criteria Not Met')
      .slice(0, 4);
  }, [profile]);

  const savedUnis = useMemo(
    () => UNIVERSITIES.filter((u) => savedUniversityIds.includes(u.id)).slice(0, 3),
    [savedUniversityIds]
  );

  const recentUnis = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => UNIVERSITIES.find((u) => u.id === id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u))
        .slice(0, 3),
    [recentlyViewedIds]
  );

  return (
    <div className="space-y-8">
      {/* Welcome & Student Profile Summary */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-mono text-violet-700 font-medium">
            Demonstration Student Dashboard · Local Storage Persistence
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome back, {profile.fullName}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {profile.previousQualification} ·{' '}
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {profile.academicPercentage.toFixed(1)}%
            </span>{' '}
            · Target: <span className="font-medium text-slate-900">{profile.desiredDegree}</span> · Budget:{' '}
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              PKR {profile.annualBudgetPKR.toLocaleString()}/yr
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            Edit Profile
          </button>
          <button
            type="button"
            onClick={() => navigate('counsellor')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Bot className="w-4 h-4" aria-hidden="true" />
            <span>Quick AI Counsellor</span>
          </button>
        </div>
      </section>

      {/* KPI Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Dashboard statistics">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Universities in Directory</p>
          <p className="mt-2 font-mono text-2xl font-bold text-blue-900 tabular-nums">
            {UNIVERSITIES.length}
          </p>
          <button
            type="button"
            onClick={() => navigate('explorer')}
            className="mt-2 text-xs font-semibold text-blue-900 hover:underline"
          >
            Explore directory →
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Matching Scholarships</p>
          <p className="mt-2 font-mono text-2xl font-bold text-violet-800 tabular-nums">
            {SCHOLARSHIPS.map((s) => matchScholarshipToProfile(s, profile)).filter((m) => m.matchStatus !== 'Criteria Not Met').length}
          </p>
          <button
            type="button"
            onClick={() => navigate('scholarships')}
            className="mt-2 text-xs font-semibold text-violet-800 hover:underline"
          >
            Review eligibility →
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Applications Tracked</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {applications.length}
          </p>
          <button
            type="button"
            onClick={() => navigate('tracker')}
            className="mt-2 text-xs font-semibold text-slate-700 hover:underline"
          >
            Open tracker →
          </button>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500 font-medium">Saved Universities & Aid</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {savedUniversityIds.length + savedScholarshipIds.length}
          </p>
          <button
            type="button"
            onClick={() => navigate('saved')}
            className="mt-2 text-xs font-semibold text-slate-700 hover:underline"
          >
            View saved list →
          </button>
        </div>
      </section>

      {/* Recommended Universities + Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Top Recommended Universities
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculated from your {profile.academicPercentage.toFixed(1)}% marks, PKR {profile.annualBudgetPKR.toLocaleString()} budget, and preferred cities. Advisory Fit Score is not an admission guarantee.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('finder')}
              className="self-start sm:self-auto inline-flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Customize Weights</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {fitRecommendations.map((item) => (
              <div
                key={item.university.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <UniversityMonogram university={item.university} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-blue-900">{item.tier}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.eligibilityStatus}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.affordabilityLabel}</span>
                    </div>
                    <h3 className="mt-0.5 font-display font-bold text-slate-900 truncate">
                      {item.university.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {item.primaryMatchProgram?.name ?? 'General Programs'} ·{' '}
                      {formatTuitionRange(
                        item.primaryMatchProgram?.annualTuitionPKR ?? item.university.tuitionAnnualMinPKR,
                        item.university.tuitionAnnualMaxPKR
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="text-right">
                    <span className="block font-mono text-lg font-bold text-violet-800 tabular-nums">
                      {item.fitScore}/100
                    </span>
                    <span className="block text-[11px] text-slate-500">Fit Score</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('university-details', { universityId: item.university.id })
                    }
                    className="px-3.5 py-2 rounded-lg border border-slate-300 hover:border-blue-900 text-xs font-semibold text-slate-800 whitespace-nowrap"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Upcoming Deadlines */}
        <section className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-blue-900" aria-hidden="true" />
                <span>Upcoming Deadlines</span>
              </h2>
              <button
                type="button"
                onClick={() => navigate('tracker')}
                className="text-xs font-semibold text-blue-900 hover:underline"
              >
                Tracker
              </button>
            </div>
            <div className="mt-2 divide-y divide-slate-100">
              {upcomingDeadlines.map((d) => {
                const days = daysUntil(d.date);
                return (
                  <div key={d.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          d.kind === 'tracker'
                            ? navigate('tracker')
                            : navigate('university-details', { universityId: d.targetId })
                        }
                        className="text-left text-sm font-semibold text-slate-900 hover:text-blue-900 truncate block max-w-full"
                      >
                        {d.title}
                      </button>
                      <p className="text-xs text-slate-500 truncate">{d.subtitle}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {formatDeadline(d.date)}
                      </p>
                      {days !== null && (
                        <p className="font-mono text-[11px] text-amber-700 tabular-nums">
                          {days >= 0 ? `${days}d left` : 'Passed'}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Deadlines reflect demonstration sample dates and your personal tracker entries. No automated push emails are sent in demo mode.
          </p>
        </section>
      </div>

      {/* Currently Open Admissions + Matching Scholarships */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Currently Open Admissions
            </h2>
            <button
              type="button"
              onClick={() => navigate('explorer')}
              className="text-xs font-semibold text-blue-900 hover:underline inline-flex items-center gap-1"
            >
              <span>All open intakes</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2 divide-y divide-slate-100">
            {openAdmissions.map((uni) => (
              <div key={uni.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => navigate('university-details', { universityId: uni.id })}
                    className="font-semibold text-sm text-slate-900 hover:text-blue-900 truncate block text-left"
                  >
                    {uni.name}
                  </button>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      {uni.city}, {uni.country}
                    </span>
                    <span aria-hidden="true">·</span>
                    <AdmissionStatusText status={uni.admissionStatus} />
                  </div>
                </div>
                <span className="font-mono text-xs text-slate-700 tabular-nums shrink-0">
                  {formatDeadline(uni.applicationDeadline)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-violet-700" aria-hidden="true" />
              <span>Scholarships Matching Your Profile</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('scholarships')}
              className="text-xs font-semibold text-blue-900 hover:underline"
            >
              View all
            </button>
          </div>
          <div className="mt-2 divide-y divide-slate-100">
            {matchingScholarships.map(({ scholarship, matchStatus }) => (
              <div key={scholarship.id} className="py-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      navigate('scholarship-details', { scholarshipId: scholarship.id })
                    }
                    className="font-semibold text-sm text-slate-900 hover:text-blue-900 text-left block"
                  >
                    {scholarship.name}
                  </button>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {scholarship.provider} · {scholarship.category} ·{' '}
                    <span className="text-emerald-700 font-medium">{matchStatus}</span>
                  </p>
                </div>
                <VerificationText status={scholarship.verificationStatus} />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Saved & Recently Viewed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-blue-900" aria-hidden="true" />
              <span>Saved Universities</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('saved')}
              className="text-xs font-semibold text-blue-900 hover:underline"
            >
              Manage saved
            </button>
          </div>
          {savedUnis.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              No saved universities yet. Bookmark institutions from the University Explorer.
            </p>
          ) : (
            <div className="mt-2 divide-y divide-slate-100">
              {savedUnis.map((u) => (
                <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                    <p className="text-xs text-slate-500">
                      {u.city} · {u.sector}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('university-details', { universityId: u.id })}
                    className="text-xs font-semibold text-blue-900 hover:underline shrink-0"
                  >
                    Open →
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>Recently Viewed</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('explorer')}
              className="text-xs font-semibold text-blue-900 hover:underline"
            >
              Browse more
            </button>
          </div>
          <div className="mt-2 divide-y divide-slate-100">
            {recentUnis.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                  <p className="text-xs text-slate-500">
                    {u.city}, {u.country}
                  </p>
                </div>
                <a
                  href={u.admissionsWebsite}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-blue-900 shrink-0"
                >
                  <span>Portal</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
