import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckSquare,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { UNIVERSITIES } from '../data/universities';
import { PROGRAMS } from '../data/programs';
import { ApplicationStatus } from '../types/unipath';
import { daysUntil, formatDeadline } from '../utils/formatters';

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Interested',
  'Preparing Documents',
  'Ready to Apply',
  'Applied',
  'Accepted',
  'Rejected',
];

export function TrackerPage() {
  const {
    applications,
    addApplication,
    updateApplicationStatus,
    updateApplicationNotes,
    updateApplicationDeadline,
    toggleChecklistItem,
    addChecklistItem,
    removeApplication,
    navigate,
  } = useUniPath();

  const [newUniId, setNewUniId] = useState(UNIVERSITIES[0].id);
  const [newProgram, setNewProgram] = useState('BS Computer Science');
  const [newDeadline, setNewDeadline] = useState('2027-02-20');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [newTaskText, setNewTaskText] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const selectedUniPrograms = useMemo(
    () => PROGRAMS.filter((p) => p.universityId === newUniId),
    [newUniId]
  );

  const visibleApps = useMemo(
    () =>
      applications.filter(
        (a) => statusFilter === 'All' || a.status === statusFilter
      ),
    [applications, statusFilter]
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newProgram.trim()) {
      setFormError('Please enter a program name.');
      return;
    }
    if (!newDeadline) {
      setFormError('Please select a target deadline date.');
      return;
    }
    addApplication(newUniId, newProgram.trim(), newDeadline);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Admission Deadline & Document Tracker
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage application stages, personal deadlines, document checklists, and notes. Reminders appear on your Dashboard (no external email/SMS alerts are sent in local mode).
            </p>
          </div>
          <div className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
            Total tracked: <strong className="text-slate-900">{applications.length}</strong>
          </div>
        </div>

        {/* Add New Tracked Application Form */}
        <form
          onSubmit={handleAdd}
          className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label htmlFor="tr-uni" className="block text-xs font-medium text-slate-700 mb-1">
              University
            </label>
            <select
              id="tr-uni"
              value={newUniId}
              onChange={(e) => {
                setNewUniId(e.target.value);
                const first = PROGRAMS.find((p) => p.universityId === e.target.value);
                if (first) setNewProgram(first.name);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
            >
              {UNIVERSITIES.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.shortName} ({u.city})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tr-prog" className="block text-xs font-medium text-slate-700 mb-1">
              Degree Program
            </label>
            <input
              id="tr-prog"
              type="text"
              list="tr-prog-suggestions"
              value={newProgram}
              onChange={(e) => setNewProgram(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
            <datalist id="tr-prog-suggestions">
              {selectedUniPrograms.map((p) => (
                <option key={p.id} value={p.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="tr-date" className="block text-xs font-medium text-slate-700 mb-1">
              Personal Deadline
            </label>
            <input
              id="tr-date"
              type="date"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Application</span>
          </button>
        </form>
        {formError && <p className="mt-2 text-xs text-red-700">{formError}</p>}

        {/* Filter Status Tabs */}
        <div className="mt-5 flex flex-wrap gap-1.5">
          {(['All', ...STATUS_OPTIONS] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                statusFilter === st
                  ? 'bg-blue-900 border-blue-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </section>

      {/* Applications List */}
      {visibleApps.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <CalendarClock className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
            No tracked applications in this view
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add a university application above or reset the status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleApps.map((app) => {
            const uni = UNIVERSITIES.find((u) => u.id === app.universityId);
            const completedCount = app.checklist.filter((c) => c.done).length;
            const days = daysUntil(app.personalDeadline);

            return (
              <article
                key={app.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        uni && navigate('university-details', { universityId: uni.id })
                      }
                      className="font-display text-lg font-bold text-slate-900 hover:text-blue-900 text-left"
                    >
                      {uni?.name ?? app.universityId}
                    </button>
                    <p className="text-xs text-slate-600 mt-0.5">{app.programName}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeApplication(app.id)}
                    aria-label={`Remove ${uni?.shortName ?? ''} application`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Status & Personal Deadline Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`status-${app.id}`}
                      className="block text-[11px] font-medium text-slate-500 mb-1"
                    >
                      Application Status
                    </label>
                    <select
                      id={`status-${app.id}`}
                      value={app.status}
                      onChange={(e) =>
                        updateApplicationStatus(app.id, e.target.value as ApplicationStatus)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`deadline-${app.id}`}
                      className="block text-[11px] font-medium text-slate-500 mb-1"
                    >
                      Deadline ({formatDeadline(app.personalDeadline)}
                      {days !== null ? ` · ${days >= 0 ? `${days}d left` : 'Passed'}` : ''})
                    </label>
                    <input
                      id={`deadline-${app.id}`}
                      type="date"
                      value={app.personalDeadline}
                      onChange={(e) => updateApplicationDeadline(app.id, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Document Checklist */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-800">Document Checklist</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {completedCount}/{app.checklist.length} done
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {app.checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleChecklistItem(app.id, item.id)}
                        className="w-full flex items-center gap-2 text-left text-xs py-1 text-slate-700 hover:text-slate-900"
                      >
                        {item.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        )}
                        <span className={item.done ? 'line-through text-slate-400' : ''}>
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addChecklistItem(app.id, newTaskText[app.id] ?? '');
                      setNewTaskText((prev) => ({ ...prev, [app.id]: '' }));
                    }}
                    className="mt-2.5 flex gap-2"
                  >
                    <label htmlFor={`add-task-${app.id}`} className="sr-only">
                      Add checklist task
                    </label>
                    <input
                      id={`add-task-${app.id}`}
                      type="text"
                      value={newTaskText[app.id] ?? ''}
                      onChange={(e) =>
                        setNewTaskText((prev) => ({ ...prev, [app.id]: e.target.value }))
                      }
                      placeholder="Add document or task..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Add
                    </button>
                  </form>
                </div>

                {/* Personal Notes */}
                <div>
                  <label
                    htmlFor={`notes-${app.id}`}
                    className="block text-[11px] font-medium text-slate-500 mb-1"
                  >
                    Personal Notes
                  </label>
                  <textarea
                    id={`notes-${app.id}`}
                    rows={2}
                    value={app.notes}
                    onChange={(e) => updateApplicationNotes(app.id, e.target.value)}
                    placeholder="Add entry test dates, fee challan notes, or required references..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
