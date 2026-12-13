import React, { useState } from 'react';
import { Lock, Save } from 'lucide-react';
import { useUniPath } from '../context/UniPathContext';
import { AcademicField, CampusEnvironment, Sector, StudentProfile } from '../types/unipath';
import { calculateAcademicPercentage } from '../utils/fitEngine';

const ALL_FIELDS: AcademicField[] = [
  'Computer Science & IT',
  'Engineering & Technology',
  'Business & Economics',
  'Medicine & Health',
  'Social Sciences & Law',
  'Natural Sciences',
  'Architecture & Design',
];

export function ProfilePage() {
  const { user, profile, updateProfile } = useUniPath();
  const [form, setForm] = useState<StudentProfile>(profile);
  const [error, setError] = useState<string | null>(null);
  const isVerifiedAccount = user?.authMode === 'verified-email' && user.verified;

  const computedPct = calculateAcademicPercentage(form.obtainedMarks, form.totalMarks);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (computedPct === null) {
      setError('Obtained marks must be between 0 and total marks (total marks > 0).');
      return;
    }
    updateProfile({
      ...form,
      fullName: form.fullName.trim(),
      email: isVerifiedAccount && user ? user.email : form.email.trim(),
      academicPercentage: computedPct,
    });
  };

  const toggleField = (field: AcademicField) => {
    setForm((prev) => ({
      ...prev,
      preferredSubjects: prev.preferredSubjects.includes(field)
        ? prev.preferredSubjects.filter((f) => f !== field)
        : [...prev.preferredSubjects, field],
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Student Profile & Personalization
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your academic marks, budget, and preferences up to date. These values automatically power the Smart Fit Engine, Scholarship Matcher, Dashboard, and AI Counsellor.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        noValidate
      >
        {error && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="p-name" className="block text-xs font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="p-name"
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="p-email" className="block text-xs font-medium text-slate-700 mb-1">
              Email Address {isVerifiedAccount ? '(Verified Account)' : ''}
            </label>
            <input
              id="p-email"
              type="email"
              value={isVerifiedAccount && user ? user.email : form.email}
              disabled={isVerifiedAccount}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={`w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm ${
                isVerifiedAccount ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : ''
              }`}
            />
          </div>

          <div>
            <label htmlFor="p-country" className="block text-xs font-medium text-slate-700 mb-1">
              Home Country
            </label>
            <input
              id="p-country"
              type="text"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="p-edulevel" className="block text-xs font-medium text-slate-700 mb-1">
              Current Education Level
            </label>
            <select
              id="p-edulevel"
              value={form.currentEducationLevel}
              onChange={(e) =>
                setForm({
                  ...form,
                  currentEducationLevel: e.target.value as StudentProfile['currentEducationLevel'],
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="Matric / O-Levels">Matric / O-Levels</option>
              <option value="Intermediate (FSc / ICS / ICom / FA)">
                Intermediate (FSc / ICS / ICom / FA)
              </option>
              <option value="A-Levels">A-Levels</option>
              <option value="Bachelor Undergraduate">Bachelor Undergraduate</option>
              <option value="Graduate">Graduate</option>
            </select>
          </div>

          <div>
            <label htmlFor="p-qual" className="block text-xs font-medium text-slate-700 mb-1">
              Previous Qualification Title
            </label>
            <input
              id="p-qual"
              type="text"
              value={form.previousQualification}
              onChange={(e) => setForm({ ...form, previousQualification: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="p-obt" className="block text-xs font-medium text-slate-700 mb-1">
                Obtained
              </label>
              <input
                id="p-obt"
                type="number"
                value={form.obtainedMarks}
                onChange={(e) => setForm({ ...form, obtainedMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="p-tot" className="block text-xs font-medium text-slate-700 mb-1">
                Total
              </label>
              <input
                id="p-tot"
                type="number"
                value={form.totalMarks}
                onChange={(e) => setForm({ ...form, totalMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1">Percentage</span>
              <div className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-mono font-bold text-blue-900 tabular-nums">
                {computedPct !== null ? `${computedPct.toFixed(1)}%` : 'Err'}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="p-degree" className="block text-xs font-medium text-slate-700 mb-1">
              Desired Degree
            </label>
            <input
              id="p-degree"
              type="text"
              value={form.desiredDegree}
              onChange={(e) => setForm({ ...form, desiredDegree: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="p-budget" className="block text-xs font-medium text-slate-700 mb-1">
              Annual Tuition Budget (PKR)
            </label>
            <input
              id="p-budget"
              type="number"
              step={25000}
              value={form.annualBudgetPKR}
              onChange={(e) => setForm({ ...form, annualBudgetPKR: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-mono tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="p-countries" className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Countries (comma-separated)
            </label>
            <input
              id="p-countries"
              type="text"
              value={form.preferredCountries.join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  preferredCountries: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="p-cities" className="block text-xs font-medium text-slate-700 mb-1">
              Preferred Cities (comma-separated)
            </label>
            <input
              id="p-cities"
              type="text"
              value={form.preferredCities.join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  preferredCities: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label htmlFor="p-sector" className="block text-xs font-medium text-slate-700 mb-1">
              Sector Preference
            </label>
            <select
              id="p-sector"
              value={form.sectorPreference}
              onChange={(e) =>
                setForm({ ...form, sectorPreference: e.target.value as 'Any' | Sector })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="Any">Any Sector</option>
              <option value="Public">Public</option>
              <option value="Private">Private</option>
            </select>
          </div>

          <div>
            <label htmlFor="p-env" className="block text-xs font-medium text-slate-700 mb-1">
              Campus Environment
            </label>
            <select
              id="p-env"
              value={form.preferredEnvironment}
              onChange={(e) =>
                setForm({
                  ...form,
                  preferredEnvironment: e.target.value as 'Any' | CampusEnvironment,
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm"
            >
              <option value="Any">Any Environment</option>
              <option value="Research-Intensive">Research-Intensive</option>
              <option value="Urban">Urban</option>
              <option value="Suburban">Suburban</option>
              <option value="Liberal Arts">Liberal Arts</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700 mb-2">
            Preferred Subject Areas
          </span>
          <div className="flex flex-wrap gap-2">
            {ALL_FIELDS.map((field) => {
              const active = form.preferredSubjects.includes(field);
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() => toggleField(field)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${
                    active
                      ? 'bg-blue-900 border-blue-900 text-white'
                      : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {field}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="p-career" className="block text-xs font-medium text-slate-700 mb-1">
            Career Interests
          </label>
          <textarea
            id="p-career"
            rows={2}
            value={form.careerInterests}
            onChange={(e) => setForm({ ...form, careerInterests: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        {/* Privacy Controls */}
        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-blue-900" aria-hidden="true" />
            <span>Privacy Controls</span>
          </p>
          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.scholarshipRequired}
              onChange={(e) => setForm({ ...form, scholarshipRequired: e.target.checked })}
              className="mt-0.5 rounded border-slate-300 text-blue-900"
            />
            <span>Highlight scholarships and financial aid in my recommendations</span>
          </label>
          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.shareProfileWithPartners}
              onChange={(e) =>
                setForm({ ...form, shareProfileWithPartners: e.target.checked })
              }
              className="mt-0.5 rounded border-slate-300 text-blue-900"
            />
            <span>
              Allow anonymized inquiry opt-in for accredited university admissions offices (disabled by default; UniPath never sells student data).
            </span>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white text-sm font-semibold"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Save Student Profile</span>
          </button>
        </div>
      </form>
    </div>
  );
}
