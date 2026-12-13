import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { SCHOLARSHIPS } from '../data/scholarships';
import { UNIVERSITY_STATS } from '../data/statistics';
import { evaluateUniversityFit } from '../utils/fitEngine';
import { CounsellorMessage } from '../types/unipath';

const SUGGESTED_PROMPTS = [
  'Which universities offer BS Computer Science in Islamabad within my budget?',
  'Which universities fit my current marks and budget?',
  'What scholarships can I apply for based on my profile?',
  'What is the difference between BS Computer Science and BS Software Engineering?',
  'What admission documents do I usually need for Pakistani public universities?',
];

export function CounsellorPage() {
  const {
    profile,
    fitWeights,
    counsellorMessages,
    addCounsellorMessage,
    clearCounsellorMessages,
    navigate,
  } = useUniPath();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [geminiAvailable, setGeminiAvailable] = useState<boolean | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setGeminiAvailable(Boolean(data?.geminiConfigured)))
      .catch(() => setGeminiAvailable(false));
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [counsellorMessages, loading]);

  const statsMap = useMemo(
    () => Object.fromEntries(UNIVERSITY_STATS.map((s) => [s.universityId, s])),
    []
  );

  const buildGroundedContext = (query: string) => {
    const q = query.toLowerCase();
    const rankedFits = UNIVERSITIES.map((u) =>
      evaluateUniversityFit(u, PROGRAMS, SCHOLARSHIPS, statsMap, profile, fitWeights)
    ).sort((a, b) => b.fitScore - a.fitScore);

    const keywordUnis = UNIVERSITIES.filter(
      (u) =>
        q.includes(u.shortName.toLowerCase()) ||
        q.includes(u.city.toLowerCase()) ||
        q.includes(u.country.toLowerCase()) ||
        u.name.toLowerCase().includes(q)
    );

    const mergedUniIds = Array.from(
      new Set([
        ...keywordUnis.map((u) => u.id),
        ...rankedFits.slice(0, 8).map((r) => r.university.id),
      ])
    ).slice(0, 10);

    const relevantUniversities = mergedUniIds.map((id) => {
      const u = UNIVERSITIES.find((x) => x.id === id)!;
      const progs = PROGRAMS.filter((p) => p.universityId === id).map((p) => ({
        name: p.name,
        level: p.degreeLevel,
        annualTuitionPKR: p.annualTuitionPKR,
        minPercentage: p.minPercentage,
      }));
      const fit = rankedFits.find((r) => r.university.id === id);
      return {
        id: u.id,
        name: u.name,
        shortName: u.shortName,
        city: u.city,
        country: u.country,
        sector: u.sector,
        admissionStatus: u.admissionStatus,
        applicationDeadline: u.applicationDeadline,
        tuitionAnnualMinPKR: u.tuitionAnnualMinPKR,
        tuitionAnnualMaxPKR: u.tuitionAnnualMaxPKR,
        minRequiredPercentage: u.minRequiredPercentage,
        entryTestRequired: u.entryTestRequired,
        historicalClosingMerit: u.historicalClosingMerit,
        verificationStatus: u.verificationStatus,
        fitScoreForStudent: fit?.fitScore,
        fitTier: fit?.tier,
        programs: progs,
      };
    });

    const relevantScholarships = SCHOLARSHIPS.slice(0, 12).map((s) => ({
      id: s.id,
      name: s.name,
      provider: s.provider,
      country: s.country,
      category: s.category,
      degreeLevels: s.degreeLevels,
      minPercentageRequired: s.minPercentageRequired,
      deadline: s.deadline,
      financialCoverageSummary: s.financialCoverageSummary,
      verificationStatus: s.verificationStatus,
    }));

    return { relevantUniversities, relevantScholarships };
  };

  const detectReferencedEntities = (text: string) => {
    const lower = text.toLowerCase();
    const uniIds = UNIVERSITIES.filter(
      (u) =>
        lower.includes(u.shortName.toLowerCase()) ||
        lower.includes(u.name.toLowerCase())
    )
      .map((u) => u.id)
      .slice(0, 5);
    const schIds = SCHOLARSHIPS.filter((s) => lower.includes(s.name.toLowerCase()))
      .map((s) => s.id)
      .slice(0, 4);
    return { uniIds, schIds };
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    setErrorBanner(null);
    const userMsg: CounsellorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toISOString(),
    };
    addCounsellorMessage(userMsg);
    setInput('');
    setLoading(true);

    const { relevantUniversities, relevantScholarships } = buildGroundedContext(clean);

    try {
      const response = await fetch('/api/counsellor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          history: counsellorMessages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
          profile,
          relevantUniversities,
          relevantScholarships,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        const errText =
          data?.error ??
          'Unable to reach UniPath AI Counsellor service right now.';
        setErrorBanner(errText);
        const topMatchedIds = relevantUniversities.slice(0, 3).map((u) => u.id);
        addCounsellorMessage({
          id: `sys-${Date.now()}`,
          role: 'assistant',
          isErrorFallback: true,
          text: `Gemini AI could not complete this request right now. Here are matching records directly from the UniPath database based on your query and profile—use the links below to inspect full details or open the Smart Fit Engine.`,
          timestamp: new Date().toISOString(),
          referencedUniversityIds: topMatchedIds,
          referencedScholarshipIds: relevantScholarships.slice(0, 2).map((s) => s.id),
        });
        return;
      }

      const replyText = String(data.reply ?? '').trim();
      const refs = detectReferencedEntities(replyText);
      addCounsellorMessage({
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        timestamp: new Date().toISOString(),
        referencedUniversityIds: refs.uniIds,
        referencedScholarshipIds: refs.schIds,
      });
    } catch {
      const errText = 'Network error communicating with /api/counsellor.';
      setErrorBanner(errText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Sidebar Context */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-violet-700 text-white flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900">
                UniPath AI Counsellor
              </h1>
              <p className="text-xs text-slate-500">
                {geminiAvailable === true
                  ? 'Connected via server-side Gemini API'
                  : geminiAvailable === false
                  ? 'Local database mode (optional GEMINI_API_KEY not set)'
                  : 'Checking counsellor service...'}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-xs space-y-1.5 text-slate-600">
            <p className="font-semibold text-slate-900">Active Profile Context</p>
            <p>
              Marks:{' '}
              <span className="font-mono font-semibold text-slate-900">
                {profile.academicPercentage.toFixed(1)}%
              </span>{' '}
              ({profile.previousQualification})
            </p>
            <p>Target Degree: {profile.desiredDegree}</p>
            <p>
              Annual Budget:{' '}
              <span className="font-mono font-semibold text-slate-900">
                PKR {profile.annualBudgetPKR.toLocaleString()}
              </span>
            </p>
            <p>Preferred Cities: {profile.preferredCities.join(', ') || 'Any'}</p>
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="mt-2 inline-block text-blue-900 font-semibold hover:underline"
            >
              Update Student Profile →
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-violet-700" aria-hidden="true" />
            <span>Try Asking</span>
          </p>
          <div className="space-y-2">
            {SUGGESTED_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                disabled={loading}
                className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-blue-800 hover:bg-slate-50 text-xs text-slate-700 transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col h-[680px]">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              Counselling Session
            </h2>
            <p className="text-[11px] text-slate-500">
              Grounded in UniPath database · Always verify final deadlines on official portals
            </p>
          </div>
          <button
            type="button"
            onClick={clearCounsellorMessages}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Chat</span>
          </button>
        </div>

        {errorBanner && (
          <div
            role="alert"
            className="mx-5 mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <span>{errorBanner}</span>
          </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4">
          {counsellorMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-800 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" aria-hidden="true" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-900 text-white'
                    : msg.isErrorFallback
                    ? 'bg-amber-50 border border-amber-200 text-slate-800'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>

                {((msg.referencedUniversityIds && msg.referencedUniversityIds.length > 0) ||
                  (msg.referencedScholarshipIds &&
                    msg.referencedScholarshipIds.length > 0)) && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex flex-wrap gap-2">
                    {msg.referencedUniversityIds?.map((uid) => {
                      const u = UNIVERSITIES.find((x) => x.id === uid);
                      if (!u) return null;
                      return (
                        <button
                          key={uid}
                          type="button"
                          onClick={() =>
                            navigate('university-details', { universityId: uid })
                          }
                          className="px-2.5 py-1 rounded-md bg-white border border-slate-300 text-xs font-semibold text-blue-900 hover:border-blue-800"
                        >
                          {u.shortName} →
                        </button>
                      );
                    })}
                    {msg.referencedScholarshipIds?.map((sid) => {
                      const s = SCHOLARSHIPS.find((x) => x.id === sid);
                      if (!s) return null;
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() =>
                            navigate('scholarship-details', { scholarshipId: sid })
                          }
                          className="px-2.5 py-1 rounded-md bg-white border border-violet-300 text-xs font-semibold text-violet-800 hover:border-violet-700"
                        >
                          {s.name.slice(0, 28)} →
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-900 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" aria-hidden="true" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Bot className="w-4 h-4 text-violet-700" aria-hidden="true" />
              <span>UniPath AI Counsellor is reviewing your profile and university records...</span>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-slate-200 flex gap-2.5"
        >
          <label htmlFor="counsellor-input" className="sr-only">
            Ask UniPath AI Counsellor a question
          </label>
          <input
            id="counsellor-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about universities, merit compatibility, scholarships, or degree differences..."
            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-800"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-sm font-semibold disabled:opacity-50"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
