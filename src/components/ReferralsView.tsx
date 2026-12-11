import React, { useState } from 'react';
import { FileHeart, Info, Plus } from 'lucide-react';
import type { ReferralRecord, ReferralStatus } from '../types';
import { getReferralStatusColor } from './RiskIndicator';

interface ReferralsViewProps {
  referrals: ReferralRecord[];
  onUpdateStatus: (referralId: string, status: ReferralStatus) => void;
  onSelectStudent: (studentId: string) => void;
  onOpenNewReferral: () => void;
}

const STATUS_OPTIONS: ReferralStatus[] = [
  'Submitted',
  'Under Review',
  'Appointment Scheduled',
  'Resolved',
];

export function ReferralsView({
  referrals,
  onUpdateStatus,
  onSelectStudent,
  onOpenNewReferral,
}: ReferralsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | ReferralStatus>('All');

  const filtered =
    statusFilter === 'All'
      ? referrals
      : referrals.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Referral History</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track priority warm referrals submitted to Student Support Services and update status
            as cases progress.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewReferral}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Priority Warm Referral</span>
        </button>
      </div>

      {/* Status Filter Segmented Controls */}
      <div
        role="group"
        aria-label="Filter referrals by status"
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
      >
        {(['All', ...STATUS_OPTIONS] as const).map((opt) => {
          const active = statusFilter === opt;
          const count =
            opt === 'All'
              ? referrals.length
              : referrals.filter((r) => r.status === opt).length;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setStatusFilter(opt)}
              aria-pressed={active}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{opt}</span>{' '}
              <span className="ml-1 font-mono text-[11px] text-slate-500 tabular-nums">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Referral History Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <FileHeart className="w-8 h-8 text-slate-300 mx-auto" aria-hidden="true" />
            <p className="text-sm font-medium text-slate-800">
              No referrals match the selected status.
            </p>
            {statusFilter !== 'All' ? (
              <button
                type="button"
                onClick={() => setStatusFilter('All')}
                className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
              >
                Show All Referrals
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenNewReferral}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
              >
                Submit First Referral
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Referral ID</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Mentor</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((ref) => (
                  <tr key={ref.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {ref.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(ref.studentId)}
                        className="text-left group cursor-pointer focus:outline-none focus-visible:underline"
                      >
                        <p className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {ref.studentName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 max-w-xs">
                          {ref.rollNumber} · {ref.reason}
                        </p>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700 whitespace-nowrap tabular-nums">
                      <div>{ref.submittedAt}</div>
                      <div className="text-[11px] text-slate-400">
                        Pref: {ref.preferredDate}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          ref.priority === 'Priority'
                            ? 'text-red-700'
                            : ref.priority === 'High'
                            ? 'text-amber-700'
                            : 'text-slate-700'
                        }`}
                      >
                        {ref.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      {ref.mentorName}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <label htmlFor={`status-${ref.id}`} className="sr-only">
                        Update referral status for {ref.studentName}
                      </label>
                      <select
                        id={`status-${ref.id}`}
                        value={ref.status}
                        onChange={(e) =>
                          onUpdateStatus(ref.id, e.target.value as ReferralStatus)
                        }
                        className={`rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 cursor-pointer ${getReferralStatusColor(
                          ref.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((statusOpt) => (
                          <option
                            key={statusOpt}
                            value={statusOpt}
                            className="text-slate-900 font-medium"
                          >
                            {statusOpt}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-start gap-2.5 text-xs text-slate-500">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Expected response target for Priority referrals: Within 24 Hours – Demo Workflow. Status
          updates are persisted locally in browser storage for demonstration purposes.
        </p>
      </div>
    </div>
  );
}
