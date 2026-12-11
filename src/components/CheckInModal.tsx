import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, FileHeart, X } from 'lucide-react';
import type { CheckInRecord, StudentWithRisk } from '../types';

interface CheckInModalProps {
  student: StudentWithRisk;
  mentorName: string;
  onClose: () => void;
  onSaveCheckIn: (record: CheckInRecord) => void;
  onProceedToReferral: () => void;
}

export function CheckInModal({
  student,
  mentorName,
  onClose,
  onSaveCheckIn,
  onProceedToReferral,
}: CheckInModalProps) {
  const firstName = student.name.split(' ')[0];
  const [studentContacted, setStudentContacted] = useState(true);
  const [needsAcademicSupport, setNeedsAcademicSupport] = useState(false);
  const [requestedCounseling, setRequestedCounseling] = useState(false);
  const [followUpRequired, setFollowUpRequired] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [savedRecord, setSavedRecord] = useState<CheckInRecord | null>(null);

  const suggestedQuestions = [
    `Hey ${firstName}, I noticed you've been a little less active recently. Is everything okay?`,
    'Are you facing any difficulties with academics or personal responsibilities?',
    'Is there anything the college can do to support you?',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !studentContacted &&
      !needsAcademicSupport &&
      !requestedCounseling &&
      !followUpRequired
    ) {
      setError('Please select at least one check-in outcome before saving.');
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const newRecord: CheckInRecord = {
      id: `chk-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      rollNumber: student.rollNumber,
      mentorName,
      date: today,
      studentContacted,
      needsAcademicSupport,
      requestedCounseling,
      followUpRequired,
      notes: notes.trim(),
    };

    onSaveCheckIn(newRecord);
    setSavedRecord(newRecord);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkin-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl my-8 overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="checkin-modal-title" className="text-lg font-semibold text-slate-900">
              Mentor Conversation Guide
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {student.name} · {student.rollNumber} · {student.department}, {student.year}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Mentor Conversation Guide"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {savedRecord ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3 rounded-lg bg-emerald-50 border border-emerald-200 p-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-900">
                  Mentor Check-In Saved
                </p>
                <p className="text-xs text-emerald-800">
                  Logged for {student.name} on {savedRecord.date} and stored in your local mentor
                  workspace.
                </p>
              </div>
            </div>

            {savedRecord.requestedCounseling && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-xs text-amber-900">
                  You noted that {firstName} requested counseling. You can initiate a Priority Warm
                  Referral now.
                </p>
                <button
                  type="button"
                  onClick={onProceedToReferral}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileHeart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Open Priority Warm Referral</span>
                </button>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Suggested Supportive Questions */}
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Suggested Supportive Questions
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Keep the tone warm, non-judgmental, and focused on practical campus support.
              </p>
              <ol className="mt-3 space-y-2.5">
                {suggestedQuestions.map((question, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-sm text-slate-800"
                  >
                    <span className="font-mono text-xs font-semibold text-blue-700 mt-0.5 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>&ldquo;{question}&rdquo;</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Outcome Checkboxes */}
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-slate-900">
                Check-In Outcomes
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-3 text-sm text-slate-800 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={studentContacted}
                    onChange={(e) => {
                      setStudentContacted(e.target.checked);
                      if (error) setError('');
                    }}
                    className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Student contacted</span>
                </label>

                <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-3 text-sm text-slate-800 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={needsAcademicSupport}
                    onChange={(e) => {
                      setNeedsAcademicSupport(e.target.checked);
                      if (error) setError('');
                    }}
                    className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Student needs academic support</span>
                </label>

                <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-3 text-sm text-slate-800 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requestedCounseling}
                    onChange={(e) => {
                      setRequestedCounseling(e.target.checked);
                      if (error) setError('');
                    }}
                    className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Student requested counseling</span>
                </label>

                <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-3 text-sm text-slate-800 hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={followUpRequired}
                    onChange={(e) => {
                      setFollowUpRequired(e.target.checked);
                      if (error) setError('');
                    }}
                    className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Follow-up required</span>
                </label>
              </div>
            </fieldset>

            {/* Optional Notes */}
            <div>
              <label
                htmlFor="checkin-notes"
                className="block text-sm font-semibold text-slate-900 mb-1.5"
              >
                Mentor Notes (Optional)
              </label>
              <textarea
                id="checkin-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Summarize key context, agreed academic flexibility, or next touchpoint..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                Save Check-In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
