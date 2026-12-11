import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { MentorSettings } from '../types';

interface SettingsViewProps {
  settings: MentorSettings;
  onSaveSettings: (updated: MentorSettings) => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  onSaveSettings,
  onResetDemoData,
}: SettingsViewProps) {
  const [form, setForm] = useState<MentorSettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...form,
      mentorName: form.mentorName.trim() || 'Prof. Ravi',
      department: form.department.trim() || 'Computer Science & Engineering',
      institution: form.institution.trim() || 'Institute of Technology — Student Success Office',
    });
    setSavedNotice(true);
    setResetNotice(false);
  };

  const handleConfirmReset = () => {
    onResetDemoData();
    setConfirmReset(false);
    setResetNotice(true);
    setSavedNotice(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your faculty mentor profile, alert preferences, and local demo workspace data.
        </p>
      </div>

      {/* Mentor Profile & Notification Preferences */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-6"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900">Faculty Mentor Profile</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Displayed on check-in logs and warm referral records.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Mentor Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={form.mentorName}
              onChange={(e) => {
                setForm({ ...form, mentorName: e.target.value });
                setSavedNotice(false);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Faculty Email
            </label>
            <input
              id="settings-email"
              type="email"
              readOnly
              value={form.mentorEmail}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono text-slate-700"
            />
          </div>

          <div>
            <label
              htmlFor="settings-dept"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Department
            </label>
            <input
              id="settings-dept"
              type="text"
              value={form.department}
              onChange={(e) => {
                setForm({ ...form, department: e.target.value });
                setSavedNotice(false);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="settings-inst"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Institution / Office
            </label>
            <input
              id="settings-inst"
              type="text"
              value={form.institution}
              onChange={(e) => {
                setForm({ ...form, institution: e.target.value });
                setSavedNotice(false);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Mentor Alert Preferences</h3>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.priorityAlertEnabled}
              onChange={(e) => {
                setForm({ ...form, priorityAlertEnabled: e.target.checked });
                setSavedNotice(false);
              }}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span className="text-sm text-slate-700">
              Flag Priority Support students (Drift Score 60+) at the top of Check-In Today
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.dailyDigestEnabled}
              onChange={(e) => {
                setForm({ ...form, dailyDigestEnabled: e.target.checked });
                setSavedNotice(false);
              }}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span className="text-sm text-slate-700">
              Enable morning check-in summary digest (simulated demo preference)
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.weeklySummaryEnabled}
              onChange={(e) => {
                setForm({ ...form, weeklySummaryEnabled: e.target.checked });
                setSavedNotice(false);
              }}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span className="text-sm text-slate-700">
              Include department-level engagement trends in weekly report view
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Preferences saved to LocalStorage.</span>
              </span>
            )}
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Transparent Risk Formula Overview */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Personal-Baseline Drift Scoring Methodology
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Every student is evaluated against their own 30-day historical attendance and engagement
          baseline rather than a class-wide average. Total Drift Score ranges from 0 to 100:
        </p>
        <ul className="text-sm text-slate-700 space-y-1.5 list-disc pl-5">
          <li>
            <strong className="font-semibold">Attendance drop (max 40 pts):</strong> 1.2 points per
            1% decline below the student&apos;s own 30-day attendance baseline.
          </li>
          <li>
            <strong className="font-semibold">Missing assignments (max 30 pts):</strong> 10 points
            per unsubmitted recent assignment.
          </li>
          <li>
            <strong className="font-semibold">Engagement drop (max 30 pts):</strong> 0.6 points per
            1% decline in LMS/class participation vs. personal baseline.
          </li>
        </ul>
        <p className="text-xs text-slate-500 pt-2">
          Categories: 0–29 Normal (Green) · 30–59 Needs Check-In (Amber) · 60–100 Priority Support
          (Red). Demo academic early-warning tool — not a medical diagnosis or mental-health
          prediction.
        </p>
      </section>

      {/* Demo Data Reset */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Demo Data Management</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Restore the initial check-ins, referrals, and mentor preferences stored in LocalStorage
              for a fresh judge demonstration.
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </div>

        {resetNotice && (
          <p className="mt-3 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Demo data has been restored to its initial state.</span>
          </p>
        )}
      </section>
    </div>
  );
}
