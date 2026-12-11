import React from 'react';
import { CheckCircle2, FileHeart, MessageSquareHeart, ArrowRight } from 'lucide-react';
import type { CheckInRecord, StudentWithRisk } from '../types';
import { getScoreTextColor, RiskIndicator } from './RiskIndicator';

interface CheckInTodayViewProps {
  students: StudentWithRisk[];
  checkIns: CheckInRecord[];
  onSelectStudent: (studentId: string) => void;
  onStartCheckIn: (studentId: string) => void;
  onStartReferral: (studentId: string) => void;
}

export function CheckInTodayView({
  students,
  checkIns,
  onSelectStudent,
  onStartCheckIn,
  onStartReferral,
}: CheckInTodayViewProps) {
  const priorityStudents = students.filter((s) => s.risk.level === 'Priority Support');
  const checkInStudents = students.filter((s) => s.risk.level === 'Needs Check-In');
  const checkInMap = new Map<string, CheckInRecord>();
  for (const c of checkIns) {
    if (!checkInMap.has(c.studentId)) {
      checkInMap.set(c.studentId, c);
    }
  }

  const renderGroup = (title: string, subtitle: string, list: StudentWithRisk[]) => (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">{list.length} students</span>
      </div>

      <div className="space-y-3">
        {list.map((student) => {
          const latestCheckIn = checkInMap.get(student.id);
          return (
            <div
              key={student.id}
              className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onSelectStudent(student.id)}
                    className="text-base font-semibold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer text-left"
                  >
                    {student.name}
                  </button>
                  <RiskIndicator level={student.risk.level} />
                  {latestCheckIn && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Check-in logged ({latestCheckIn.date})</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-slate-700">{student.rollNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{student.department}</span>
                  <span aria-hidden="true">·</span>
                  <span>{student.year}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Attendance {student.currentAttendance}% (base {student.attendanceBaseline}%)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {student.missingAssignments} missing
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    Engagement {student.engagementChange}%
                  </span>
                </p>

                <p className="text-sm text-slate-700">
                  {student.risk.reasons.map((r) => r.summary).join(' ')}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0 lg:pl-4 lg:border-l lg:border-slate-100">
                <div className="text-right hidden sm:block">
                  <p className="text-[11px] text-slate-500">Drift Score</p>
                  <p
                    className={`font-mono text-lg font-bold tabular-nums ${getScoreTextColor(
                      student.risk.level
                    )}`}
                  >
                    {student.risk.score}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onStartCheckIn(student.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <MessageSquareHeart className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Check-In</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartReferral(student.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileHeart className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Refer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectStudent(student.id)}
                    aria-label={`Open full profile for ${student.name}`}
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Check-In Today</h1>
        <p className="mt-1 text-sm text-slate-600">
          Actionable outreach queue ordered by personal-baseline drift severity. Launch a
          conversation guide or warm referral directly from any row.
        </p>
      </div>

      {renderGroup(
        'Priority Support (Score 60–100)',
        'Recommended for supportive 1-on-1 faculty check-in within 24 hours.',
        priorityStudents
      )}

      {renderGroup(
        'Needs Check-In (Score 30–59)',
        'Recommended for an informal check-in this week to review attendance and coursework load.',
        checkInStudents
      )}
    </div>
  );
}
