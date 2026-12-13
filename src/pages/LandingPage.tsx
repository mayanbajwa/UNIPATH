import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { SCHOLARSHIPS } from '../data/scholarships';
import { formatDeadline, formatTuitionRange } from '../utils/formatters';
import {
  AdmissionStatusText,
  UniPathLogo,
  UniversityVisual,
  VerificationText,
} from '../components/SharedUI';

type InfoModalTopic = 'about' | 'contact' | 'privacy' | 'terms' | null;

const HERO_CAMPUS_PHOTO =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/NUST_Lake%2C_Islamabad.jpg/960px-NUST_Lake%2C_Islamabad.jpg';
const COUNSELLOR_LIBRARY_PHOTO =
  'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Gad_%26_Birgit_Rausing_Library%2C_LUMS.jpg/960px-Gad_%26_Birgit_Rausing_Library%2C_LUMS.jpg';

export function LandingPage() {
  const { navigate, signInDemo, user } = useUniPath();
  const [heroQuery, setHeroQuery] = useState('');
  const [infoModal, setInfoModal] = useState<InfoModalTopic>(null);
  const [heroPhotoFailed, setHeroPhotoFailed] = useState(false);
  const [libraryPhotoFailed, setLibraryPhotoFailed] = useState(false);

  const featuredUniversities = UNIVERSITIES.slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('explorer', { explorerQuery: heroQuery.trim() });
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="text-left focus-visible:outline-2 focus-visible:outline-blue-800 rounded"
            aria-label="UniPath home"
          >
            <UniPathLogo />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => navigate('explorer')}
              className="hover:text-blue-900 transition-colors whitespace-nowrap shrink-0"
            >
              Universities
            </button>
            <button
              type="button"
              onClick={() => navigate('finder')}
              className="hover:text-blue-900 transition-colors whitespace-nowrap shrink-0"
            >
              Fit Engine
            </button>
            <button
              type="button"
              onClick={() => navigate('scholarships')}
              className="hover:text-blue-900 transition-colors whitespace-nowrap shrink-0"
            >
              Scholarships
            </button>
            <button
              type="button"
              onClick={() => navigate('counsellor')}
              className="hover:text-blue-900 transition-colors whitespace-nowrap shrink-0"
            >
              AI Counsellor
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => (user ? navigate('dashboard') : navigate('auth'))}
              className="px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-950 transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Open Dashboard' : 'Get Started'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-semibold text-violet-700 mb-3">
                UniPath · Your future university, discovered intelligently
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.1] text-balance max-w-2xl">
                Your future deserves better decisions.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Discover universities, compare degrees, find scholarships, and make smarter education decisions with AI — built for students in Pakistan and international applicants.
              </p>

              {/* Search University Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-xl"
                role="search"
                aria-label="Search universities and degrees"
              >
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <label htmlFor="landing-uni-search" className="sr-only">
                    Search university, degree, city, or subject
                  </label>
                  <input
                    id="landing-uni-search"
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search NUST, BS Computer Science, Islamabad..."
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Search Directory
                </button>
              </form>

              {/* Primary + Secondary CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('finder')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Find My University</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('scholarships')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>Explore Scholarships</span>
                </button>
                <button
                  type="button"
                  onClick={signInDemo}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-slate-700 hover:text-blue-900 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Try Demo Workspace</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                {!heroPhotoFailed ? (
                  <img
                    src={HERO_CAMPUS_PHOTO}
                    alt="NUST H-12 Campus Lake and academic blocks in Islamabad"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroPhotoFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[280px] bg-gradient-to-br from-slate-900 via-blue-950 to-violet-950 flex flex-col justify-center items-center text-white p-6 text-center">
                    <Building2 className="w-10 h-10 text-violet-300 mb-3" aria-hidden="true" />
                    <p className="font-display text-lg font-bold">NUST H-12 Campus · Islamabad</p>
                    <p className="text-xs text-slate-300 mt-1">Offline Campus Preview Mode</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-5 text-white">
                  <p className="text-xs font-mono text-blue-200">
                    NUST H-12 Campus, Islamabad · Wikimedia Commons (CC BY-SA 4.0)
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    Evaluate verified 2025–2026 fees, admission portals, and merit records in one place.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column Platform Scope Strip below hero */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-b border-slate-200 py-6">
            <div>
              <p className="font-mono text-2xl font-bold text-blue-900 tabular-nums">
                {UNIVERSITIES.length}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Pakistani & international university profiles
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-violet-800 tabular-nums">
                {SCHOLARSHIPS.length}
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Merit, need-based & fully funded scholarships
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                7 Factors
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Weighted Fit Engine with customizable priorities
              </p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                100% Transparent
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Explicit verification labels & zero fabricated stats
              </p>
            </div>
          </div>
        </section>

        {/* Key Capabilities (Asymmetric Bento Grid) */}
        <section className="bg-slate-50 border-y border-slate-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                Everything a student needs before applying
              </h2>
              <p className="mt-2 text-slate-600">
                Built around realistic Pakistani board marks, entry test requirements, family tuition budgets, and verified academic data.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-violet-700 font-medium">01. Core Engine</p>
                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                    Personalized University Fit Engine
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-xl">
                    Enter your FSc, ICS, A-Levels, or Bachelor marks, annual tuition budget, and target city. UniPath computes a transparent 0–100 Fit Score across 7 weighted criteria and sorts options into Strong Matches, Possible Matches, Ambitious Options, and Currently Ineligible.
                  </p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => navigate('finder')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:text-blue-950"
                  >
                    <span>Launch Fit Engine</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-blue-800 font-medium">02. Financial Aid</p>
                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                    Scholarship Matching
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Filter HEC, PEEF, LUMS NOP, NUST Financial Aid, DAAD, Chevening, and Türkiye Bursları against your academic marks and funding needs.
                  </p>
                </div>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => navigate('scholarships')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:text-blue-950"
                  >
                    <span>Browse Scholarships</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-blue-800 font-medium">03. Side-by-Side</p>
                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                    University Comparison & Outcomes
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Compare up to 4 universities across tuition, closing merit estimates, accreditation councils, and verified graduation or employment metrics.
                  </p>
                </div>
                <div className="mt-6 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('compare')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:text-blue-950"
                  >
                    <span>Compare Tool</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('performance')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-slate-900"
                  >
                    <BarChart3 className="w-4 h-4" aria-hidden="true" />
                    <span>Stats</span>
                  </button>
                </div>
              </div>

              <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-7">
                  <p className="text-xs font-mono text-violet-700 font-medium">04. AI Guidance</p>
                  <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                    UniPath AI Counsellor
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Ask practical questions about BS Computer Science vs Software Engineering, Islamabad vs Lahore options within budget, or required admission documents. Grounded in UniPath’s stored records—never fabricating cutoffs or deadlines.
                  </p>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => navigate('counsellor')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-700 text-white text-sm font-semibold hover:bg-violet-800 transition-colors"
                    >
                      <Bot className="w-4 h-4" aria-hidden="true" />
                      <span>Open AI Counsellor</span>
                    </button>
                  </div>
                </div>
                <div className="sm:col-span-5">
                  {!libraryPhotoFailed ? (
                    <div>
                      <img
                        src={COUNSELLOR_LIBRARY_PHOTO}
                        alt="Gad and Birgit Rausing Library at LUMS campus in Lahore"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setLibraryPhotoFailed(true)}
                        className="w-full h-44 object-cover rounded-lg border border-slate-200"
                      />
                      <p className="mt-1.5 text-[11px] text-slate-500">
                        LUMS Library, Lahore · Wikimedia Commons (CC BY-SA 4.0)
                      </p>
                    </div>
                  ) : (
                    <div className="w-full h-44 rounded-lg border border-slate-200 bg-gradient-to-br from-slate-900 via-blue-950 to-violet-950 flex flex-col items-center justify-center text-white p-4 text-center">
                      <Building2 className="w-7 h-7 text-violet-300 mb-2" aria-hidden="true" />
                      <span className="text-xs font-semibold">LUMS Library · Lahore</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            How UniPath works
          </h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-slate-200 rounded-xl p-6 bg-white">
              <span className="font-mono text-sm font-semibold text-blue-900">Step 01</span>
              <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                Enter your marks & budget
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Add your Matric/O-Levels, FSc/ICS/A-Levels, target degree, preferred cities, and annual fee budget.
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-6 bg-white">
              <span className="font-mono text-sm font-semibold text-violet-700">Step 02</span>
              <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                Compare fit, merit & aid
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Review personalized Fit Scores, historical merit comparisons, linked scholarships, and side-by-side university tables.
              </p>
            </div>
            <div className="border border-slate-200 rounded-xl p-6 bg-white">
              <span className="font-mono text-sm font-semibold text-blue-900">Step 03</span>
              <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                Track deadlines & documents
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Save target universities, check off required CNIC, transcript, and entry test tasks, and track every application stage.
              </p>
            </div>
          </div>
        </section>

        {/* Featured Universities */}
        <section className="bg-slate-50 border-t border-slate-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                  Featured universities
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Verified 2025–2026 university directory records showing tuition schedules, campus maps, and official portal links.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('explorer')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-900 hover:text-blue-950 whitespace-nowrap"
              >
                <span>View all {UNIVERSITIES.length} universities</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredUniversities.map((uni) => (
                <article
                  key={uni.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <UniversityVisual university={uni} aspect="h-40" />
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <AdmissionStatusText status={uni.admissionStatus} />
                      <VerificationText status={uni.verificationStatus} />
                    </div>
                    <h3 className="mt-2.5 font-display text-lg font-bold text-slate-900 leading-snug">
                      {uni.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <a
                        href={uni.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-blue-900 hover:underline"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {uni.city}, {uni.country}
                        </span>
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>{uni.sector}</span>
                      <span aria-hidden="true">·</span>
                      <a
                        href={uni.googleMapsDirectionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-900 hover:underline"
                      >
                        <Navigation className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Directions</span>
                      </a>
                    </p>
                    <p className="mt-3 text-sm text-slate-600 line-clamp-2">{uni.description}</p>
                    <dl className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <dt className="text-slate-500">Est. Annual Tuition</dt>
                        <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                          {formatTuitionRange(uni.tuitionAnnualMinPKR, uni.tuitionAnnualMaxPKR)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Deadline</dt>
                        <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                          {formatDeadline(uni.applicationDeadline)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('university-details', { universityId: uni.id })}
                      className="flex-1 py-2.5 px-3 rounded-lg border border-slate-300 hover:border-blue-900 hover:text-blue-900 text-xs font-semibold text-slate-800 transition-colors"
                    >
                      View Profile
                    </button>
                    <a
                      href={uni.admissionsWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 py-2.5 px-3 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>Portal</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Trust and Data Transparency */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-slate-900 text-white rounded-xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-violet-300">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Data Integrity & Editorial Independence</span>
              </div>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-balance">
                Built on verification transparency, never invented rankings
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Every university, merit estimate, and scholarship record in UniPath carries a verification status, source link, and data year. Undisclosed institutional statistics display "Not Disclosed" rather than guesses, and sponsored listings never alter a student’s Fit Score.
              </p>
            </div>
            <div className="lg:col-span-4 space-y-3 text-sm text-slate-200">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>HEC, PEC, NCEAC & international accreditation tags</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Clear separation of graduation, retention & employment metrics</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>Student academic profiles remain private by default</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Compass className="w-5 h-5 text-blue-900" aria-hidden="true" />
            <span className="font-display font-bold text-slate-900">UniPath</span>
            <span className="text-xs text-slate-500">
              Your future university, discovered intelligently.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <button type="button" onClick={() => setInfoModal('about')} className="hover:text-slate-900">
              About
            </button>
            <button type="button" onClick={() => setInfoModal('contact')} className="hover:text-slate-900">
              Contact
            </button>
            <button type="button" onClick={() => setInfoModal('privacy')} className="hover:text-slate-900">
              Privacy
            </button>
            <button type="button" onClick={() => setInfoModal('terms')} className="hover:text-slate-900">
              Terms
            </button>
          </div>
        </div>
      </footer>

      {/* Footer Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-modal-title"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 id="footer-modal-title" className="font-display text-lg font-bold text-slate-900 capitalize">
                UniPath · {infoModal}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-4 text-sm text-slate-600 space-y-3 leading-relaxed">
              {infoModal === 'about' && (
                <p>
                  UniPath is an educational intelligence platform designed to help intermediate, A-Level, and undergraduate students in Pakistan and internationally evaluate degrees, tuition budgets, scholarships, and verified university outcomes without guesswork.
                </p>
              )}
              {infoModal === 'contact' && (
                <p>
                  Reach the UniPath academic data team at hello@unipath.edu.pk for institutional data corrections, accreditation updates, or university portal partnerships.
                </p>
              )}
              {infoModal === 'privacy' && (
                <p>
                  UniPath never sells personal student data or exposes academic profiles to partner institutions without explicit opt-in consent. In Local Demo Mode, all profile, saved items, and tracker data stay strictly inside your browser’s localStorage.
                </p>
              )}
              {infoModal === 'terms' && (
                <p>
                  UniPath Fit Scores and demonstration merit estimates are advisory tools—not admission probabilities or guarantees. Always confirm final deadlines, eligibility rules, and fee challans on official university or scholarship portals.
                </p>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 rounded-lg bg-blue-900 text-white text-sm font-semibold hover:bg-blue-950"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
