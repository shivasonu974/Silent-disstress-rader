import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileHeart,
  Info,
  MessageSquareHeart,
} from 'lucide-react';
import type { CheckInRecord, ReferralRecord, StudentWithRisk } from '../types';
import {
  getReferralStatusColor,
  getScoreBarColor,
  getScoreTextColor,
  RiskIndicator,
} from './RiskIndicator';

interface StudentDetailViewProps {
  student: StudentWithRisk;
  checkIns: CheckInRecord[];
  referrals: ReferralRecord[];
  onBack: () => void;
  onStartCheckIn: () => void;
  onStartReferral: () => void;
}

export function StudentDetailView({
  student,
  checkIns,
  referrals,
  onBack,
  onStartCheckIn,
  onStartReferral,
}: StudentDetailViewProps) {
  const studentCheckIns = checkIns.filter((c) => c.studentId === student.id);
  const studentReferrals = referrals.filter((r) => r.studentId === student.id);
  const currentEngagement = Math.max(
    0,
    Math.min(100, student.engagementBaseline + student.engagementChange)
  );

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Action */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to previous view</span>
        </button>
      </div>

      {/* Student Profile Header & Primary Actions */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {student.name}
              </h1>
              <RiskIndicator level={student.risk.level} />
            </div>
            <p className="text-sm text-slate-600 flex items-center gap-2 flex-wrap">
              <span className="font-mono font-medium text-slate-800">{student.rollNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Department: {student.department}</span>
              <span aria-hidden="true">·</span>
              <span>Year: {student.year}</span>
              <span aria-hidden="true">·</span>
              <span>{student.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartCheckIn}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquareHeart className="w-4 h-4" aria-hidden="true" />
              <span>Start Mentor Check-In</span>
            </button>
            <button
              type="button"
              onClick={onStartReferral}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-700 bg-white border border-red-300 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileHeart className="w-4 h-4" aria-hidden="true" />
              <span>Priority Warm Referral</span>
            </button>
          </div>
        </div>

        {/* Key Signal Strip */}
        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Attendance Baseline</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {student.attendanceBaseline}%
            </p>
            <p className="text-xs text-slate-500">Own 30-day avg</p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Current Attendance</p>
            <p
              className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
                student.risk.attendanceDrop >= 15 ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {student.currentAttendance}%
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              {student.risk.attendanceDrop > 0
                ? `-${student.risk.attendanceDrop}% vs. baseline`
                : 'On baseline'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Missing Assignments</p>
            <p
              className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
                student.missingAssignments >= 2
                  ? 'text-red-700'
                  : student.missingAssignments === 1
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {student.missingAssignments}
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              of {student.totalRecentAssignments} recent
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Engagement Change</p>
            <p
              className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
                student.engagementChange <= -20
                  ? 'text-red-700'
                  : student.engagementChange < 0
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {student.engagementChange > 0
                ? `+${student.engagementChange}%`
                : `${student.engagementChange}%`}
            </p>
            <p className="text-xs text-slate-500 tabular-nums">Now {currentEngagement}%</p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Dynamic Risk Score</p>
            <p
              className={`mt-1 font-mono text-xl font-semibold tabular-nums ${getScoreTextColor(
                student.risk.level
              )}`}
            >
              {student.risk.score} / 100
            </p>
            <p className="text-xs text-slate-500">{student.risk.level}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Last Portal Activity</p>
            <p className="mt-1 text-base font-semibold text-slate-900">{student.lastActive}</p>
            <p className="text-xs text-slate-500">LMS & attendance log</p>
          </div>
        </div>
      </section>

      {/* Two-column Charts: Attendance Trend & Engagement Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trend Chart */}
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Attendance Trend (30 Days)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Dashed line indicates {student.name.split(' ')[0]}&apos;s personal baseline (
                {student.attendanceBaseline}%).
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
              {student.currentAttendance}% now
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={student.history} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[30, 100]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value ?? 0}%`, 'Attendance']}
                />
                <ReferenceLine
                  y={student.attendanceBaseline}
                  stroke="#94A3B8"
                  strokeDasharray="4 4"
                />
                <Line
                  type="monotone"
                  dataKey="attendance"
                  stroke="#1D4ED8"
                  strokeWidth={2.25}
                  dot={{ r: 3, fill: '#1D4ED8' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Engagement Trend Chart */}
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Engagement Trend (30 Days)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                LMS logins, lab participation, and submissions vs. personal baseline (
                {student.engagementBaseline}%).
              </p>
            </div>
            <span
              className={`font-mono text-xs font-semibold tabular-nums ${
                student.engagementChange < 0 ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {student.engagementChange > 0
                ? `+${student.engagementChange}%`
                : `${student.engagementChange}%`}
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={student.history} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="studentEngGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[20, 100]}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value ?? 0}%`, 'Engagement']}
                />
                <ReferenceLine
                  y={student.engagementBaseline}
                  stroke="#94A3B8"
                  strokeDasharray="4 4"
                />
                <Area
                  type="monotone"
                  dataKey="engagement"
                  stroke="#D97706"
                  strokeWidth={2.25}
                  fill="url(#studentEngGrad)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Detected Changes + Suggested Mentor Action & Assignment Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Detected Changes & Transparent Drift Score Breakdown */}
        <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Detected Changes &amp; Drift Score Breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Calculated dynamically against {student.name}&apos;s own historical baseline.
              </p>
            </div>
            <span
              className={`font-mono text-lg font-bold tabular-nums ${getScoreTextColor(
                student.risk.level
              )}`}
            >
              {student.risk.score}/100
            </span>
          </div>

          <div className="space-y-4">
            {student.risk.reasons.map((reason) => {
              const pct = Math.round((reason.points / reason.maxPoints) * 100);
              return (
                <div key={reason.signal} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{reason.signal} Signal</span>
                    <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                      {reason.points} / {reason.maxPoints} pts
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 65
                          ? 'bg-red-600'
                          : pct >= 35
                          ? 'bg-amber-500'
                          : 'bg-emerald-600'
                      }`}
                      style={{ width: `${Math.max(pct, reason.points > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-600">{reason.summary}</p>
                </div>
              );
            })}
          </div>

          {/* Suggested Mentor Action */}
          <div className="pt-5 border-t border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">Suggested Mentor Action</h3>
            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
              {student.risk.suggestedAction}
            </p>
            <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Demo academic risk indicator only — intended to support empathetic faculty outreach,
                not a medical diagnosis or mental-health prediction.
              </span>
            </div>
          </div>
        </section>

        {/* Assignment Activity */}
        <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900">Assignment Activity</h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {student.missingAssignments} missing
            </span>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {student.assignments.map((asg) => (
              <div key={asg.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{asg.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {asg.course} · Due {asg.dueDate}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                    asg.status === 'Missing'
                      ? 'text-red-700'
                      : asg.status === 'Late'
                      ? 'text-amber-700'
                      : 'text-emerald-700'
                  }`}
                >
                  {asg.status}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Submission completion</span>
            <span className="font-mono font-semibold text-slate-800 tabular-nums">
              {Math.round(
                ((student.totalRecentAssignments - student.missingAssignments) /
                  student.totalRecentAssignments) *
                  100
              )}
              %
            </span>
          </div>
        </section>
      </div>

      {/* Mentor Check-In & Referral Log for this Student */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Mentor Check-In History</span>
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {studentCheckIns.length} logged
            </span>
          </div>

          {studentCheckIns.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-sm text-slate-600">
                No mentor check-ins recorded for {student.name} yet.
              </p>
              <button
                type="button"
                onClick={onStartCheckIn}
                className="text-sm font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-2 cursor-pointer"
              >
                Start Mentor Check-In
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {studentCheckIns.map((record) => {
                const outcomes = [
                  record.studentContacted && 'Student contacted',
                  record.needsAcademicSupport && 'Needs academic support',
                  record.requestedCounseling && 'Requested counseling',
                  record.followUpRequired && 'Follow-up required',
                ].filter(Boolean) as string[];

                return (
                  <div key={record.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-medium text-slate-800">{record.mentorName}</span>
                      <span className="font-mono tabular-nums">{record.date}</span>
                    </div>
                    <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5 flex-wrap">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{outcomes.join(' · ')}</span>
                    </p>
                    {record.notes && (
                      <p className="text-sm text-slate-600 leading-relaxed">{record.notes}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Counseling Referrals</span>
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {studentReferrals.length} submitted
            </span>
          </div>

          {studentReferrals.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-sm text-slate-600">
                No counseling referrals submitted for {student.name}.
              </p>
              <button
                type="button"
                onClick={onStartReferral}
                className="text-sm font-semibold text-red-700 hover:text-red-800 underline underline-offset-2 cursor-pointer"
              >
                Create Priority Warm Referral
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {studentReferrals.map((ref) => (
                <div key={ref.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900">{ref.id}</span>
                    <span className={`font-semibold ${getReferralStatusColor(ref.status)}`}>
                      {ref.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-800">{ref.reason}</p>
                  <p className="text-xs text-slate-500">
                    Priority: {ref.priority} · Preferred date: {ref.preferredDate} · Target: Within
                    24 Hours (Demo Workflow)
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
