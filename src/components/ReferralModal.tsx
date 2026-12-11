import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ReferralPriority, ReferralRecord, StudentWithRisk } from '../types';
import { generateReferralId } from '../utils/riskEngine';

interface ReferralModalProps {
  student?: StudentWithRisk;
  allStudents: StudentWithRisk[];
  existingReferrals: ReferralRecord[];
  mentorName: string;
  onClose: () => void;
  onSubmitReferral: (referral: ReferralRecord) => void;
  onViewReferrals?: () => void;
}

function getDefaultPreferredDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
}

export function ReferralModal({
  student,
  allStudents,
  existingReferrals,
  mentorName,
  onClose,
  onSubmitReferral,
  onViewReferrals,
}: ReferralModalProps) {
  const [selectedStudentId, setSelectedStudentId] = useState(
    student?.id ?? allStudents[0]?.id ?? ''
  );
  const activeStudent =
    student ?? allStudents.find((s) => s.id === selectedStudentId) ?? allStudents[0];

  const defaultReason = activeStudent
    ? `Attendance dropped ${activeStudent.risk.attendanceDrop}% below personal baseline with ${activeStudent.missingAssignments} missing assignments and ${activeStudent.engagementChange}% engagement shift.`
    : '';

  const [reason, setReason] = useState(student ? defaultReason : '');
  const [priority, setPriority] = useState<ReferralPriority>(
    activeStudent?.risk.level === 'Priority Support' ? 'Priority' : 'High'
  );
  const [mentorNotes, setMentorNotes] = useState('');
  const [preferredDate, setPreferredDate] = useState(getDefaultPreferredDate());
  const [error, setError] = useState('');
  const [submittedReferral, setSubmittedReferral] = useState<ReferralRecord | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent) {
      setError('Please select a student.');
      return;
    }
    if (!reason.trim()) {
      setError('Please enter a referral reason.');
      return;
    }
    if (!preferredDate) {
      setError('Please select a preferred appointment date.');
      return;
    }

    const newReferral: ReferralRecord = {
      id: generateReferralId(existingReferrals),
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      rollNumber: activeStudent.rollNumber,
      reason: reason.trim(),
      priority,
      mentorNotes: mentorNotes.trim(),
      preferredDate,
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'Submitted',
      mentorName,
    };

    onSubmitReferral(newReferral);
    setSubmittedReferral(newReferral);
    setError('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="referral-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-xl my-8 overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="referral-modal-title" className="text-lg font-semibold text-slate-900">
              Priority Warm Referral
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Fast-track counseling handoff to Student Support Services
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Priority Warm Referral form"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submittedReferral ? (
          <div className="p-6 space-y-5">
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-900">
                  Priority Referral Submitted
                </p>
                <p className="text-xs text-emerald-800">
                  Warm referral recorded for {submittedReferral.studentName} (
                  {submittedReferral.rollNumber}).
                </p>
              </div>
            </div>

            <dl className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Referral ID</dt>
                <dd className="font-mono font-semibold text-slate-900">{submittedReferral.id}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Referral Status</dt>
                <dd className="font-semibold text-blue-700">Priority Referral Submitted</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Expected Response Target</dt>
                <dd className="font-semibold text-slate-900">Within 24 Hours – Demo Workflow</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Preferred Date</dt>
                <dd className="font-mono text-slate-800">{submittedReferral.preferredDate}</dd>
              </div>
            </dl>

            <div className="flex items-start gap-2.5 rounded-lg bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Simulated demo workflow: this submission is saved locally in your browser to
                demonstrate faculty-to-counselor handoff tracking. No real counseling appointment
                has been booked.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              {onViewReferrals && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewReferrals();
                  }}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  View Referral History
                </button>
              )}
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
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="referral-student-name"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Student Name
                </label>
                {student ? (
                  <input
                    id="referral-student-name"
                    type="text"
                    readOnly
                    value={student.name}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800"
                  />
                ) : (
                  <select
                    id="referral-student-name"
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    {allStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.rollNumber})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label
                  htmlFor="referral-roll-number"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Roll Number
                </label>
                <input
                  id="referral-roll-number"
                  type="text"
                  readOnly
                  value={activeStudent?.rollNumber ?? ''}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono text-slate-800"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="referral-reason"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Referral Reason
              </label>
              <textarea
                id="referral-reason"
                rows={2}
                required
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Describe observed engagement changes or student support request..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="referral-priority"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Priority Level
                </label>
                <select
                  id="referral-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ReferralPriority)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  <option value="Priority">Priority (Target: Within 24h)</option>
                  <option value="High">High (Target: 24–48h)</option>
                  <option value="Standard">Standard (Target: 3–5 days)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="referral-date"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Preferred Appointment Date
                </label>
                <input
                  id="referral-date"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => {
                    setPreferredDate(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="referral-notes"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Mentor Notes
              </label>
              <textarea
                id="referral-notes"
                rows={3}
                value={mentorNotes}
                onChange={(e) => setMentorNotes(e.target.value)}
                placeholder="Share helpful context from your mentor check-in conversation (with student consent)..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div className="flex items-start gap-2 text-xs text-slate-500">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Demo workflow simulation: submitting creates a tracked referral record locally and
                does not book an external counselor appointment.
              </span>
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

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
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
                Submit Referral
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
