import React, { useEffect, useState } from 'react';

interface PortalSummary {
  id: string;
  country: string;
  countryCode: string;
  portalName: string;
  portalUrl: string;
  syncMode: string;
  lastSynced: string;
  summary: string;
  capabilities: {
    programs: boolean;
    tuition: boolean;
    scholarships: boolean;
    admissions: boolean;
    outcomes: boolean;
  };
  recordCount: number;
}

interface EvaluatedRecord {
  id: string;
  title: string;
  degreeLevel: string;
  field: string;
  institution: string;
  cityOrRegion: string;
  tuitionNote: string;
  admissionNote: string;
  scholarshipNote?: string;
  outcomeNote?: string;
  fitStatus: 'within-reach' | 'stretch' | 'check-criteria';
  fitReason: string;
}

interface CountryDetailResponse {
  portal: Omit<PortalSummary, 'recordCount'>;
  records: EvaluatedRecord[];
}

export const GlobalPortalsView: React.FC = () => {
  const [portals, setPortals] = useState<PortalSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>('australia');
  const [detail, setDetail] = useState<CountryDetailResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [targetDegree, setTargetDegree] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    fetch('/api/portals')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load country portals from /api/portals');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const list: PortalSummary[] = Array.isArray(data.portals) ? data.portals : [];
        setPortals(list);
        if (list.length > 0 && !list.some((p) => p.id === selectedId)) {
          setSelectedId(list[0].id);
        }
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load portals');
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    setLoadingDetail(true);

    const params = new URLSearchParams();
    if (targetDegree.trim()) params.set('degree', targetDegree.trim());
    const qs = params.toString() ? `?${params.toString()}` : '';

    fetch(`/api/portals/${encodeURIComponent(selectedId)}${qs}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load selected country portal data');
        return res.json();
      })
      .then((data: CountryDetailResponse) => {
        if (!active) return;
        setDetail(data);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load country details');
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });

    return () => {
      active = false;
    };
  }, [selectedId, targetDegree]);

  const filteredPortals = portals.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.country.toLowerCase().includes(q) ||
      p.portalName.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Global National Study Portals ({portals.length} Countries)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Browse official national higher-education portals, inspect synced study data, and jump straight to each country’s official website.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search country or portal..."
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={targetDegree}
              onChange={(e) => setTargetDegree(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              <option value="">All Degree Levels</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Master">Master</option>
              <option value="PhD">PhD</option>
              <option value="Diploma">Diploma</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {error} — make sure all files in <code>server/portals/</code> and <code>server.ts</code> are saved and the server is restarted.
        </div>
      )}

      {loadingList ? (
        <div className="text-sm text-slate-500">Loading 21 country portals...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left column: All 21 countries */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 max-h-[620px] overflow-y-auto space-y-2">
            {filteredPortals.map((portal) => {
              const isSelected = portal.id === selectedId;
              return (
                <button
                  key={portal.id}
                  type="button"
                  onClick={() => setSelectedId(portal.id)}
                  className={`w-full text-left p-3 rounded-lg border transition ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {portal.country} <span className="text-xs text-slate-500">({portal.countryCode})</span>
                    </span>
                    <span className="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                      {portal.portalName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{portal.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Right column: Selected country details & official portal link */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
            {loadingDetail || !detail ? (
              <div className="text-sm text-slate-500">Loading portal details...</div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs uppercase tracking-wide text-slate-500">
                      {detail.portal.country} • Synced {detail.portal.lastSynced}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                      {detail.portal.portalName}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{detail.portal.summary}</p>
                  </div>
                  <a
                    href={detail.portal.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Visit Official Portal ↗
                  </a>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  {Object.entries(detail.portal.capabilities).map(([key, enabled]) => (
                    <span
                      key={key}
                      className={`px-2.5 py-1 rounded-full border ${
                        enabled
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200'
                      }`}
                    >
                      {key}: {enabled ? 'Available' : 'Verify on Portal'}
                    </span>
                  ))}
                </div>

                <div className="space-y-3">
                  {detail.records.map((rec) => (
                    <div
                      key={rec.id}
                      className="border border-slate-200 rounded-lg p-4 space-y-2 bg-slate-50/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-semibold text-slate-900">{rec.title}</h4>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {rec.degreeLevel} • {rec.fitStatus}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong>Providers:</strong> {rec.institution} ({rec.cityOrRegion})
                      </p>
                      <p className="text-xs text-slate-700">
                        <strong>Tuition & Costs:</strong> {rec.tuitionNote}
                      </p>
                      <p className="text-xs text-slate-700">
                        <strong>Admissions:</strong> {rec.admissionNote}
                      </p>
                      {rec.scholarshipNote && (
                        <p className="text-xs text-slate-700">
                          <strong>Scholarships:</strong> {rec.scholarshipNote}
                        </p>
                      )}
                      {rec.outcomeNote && (
                        <p className="text-xs text-slate-700">
                          <strong>Outcomes:</strong> {rec.outcomeNote}
                        </p>
                      )}
                      <p className="text-xs text-blue-700 pt-1">
                        <strong>Fit Note:</strong> {rec.fitReason}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};