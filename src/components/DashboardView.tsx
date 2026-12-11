import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import type {
  CheckInRecord,
  DashboardMetrics,
  RiskLevel,
  StudentWithRisk,
} from '../types';
import type { CohortTrendPoint } from '../utils/riskEngine';
import { getScoreBarColor, getScoreTextColor, RiskIndicator } from './RiskIndicator';

interface DashboardViewProps {
  mentorName: string;
  metrics: DashboardMetrics;
  trendData: CohortTrendPoint[];
  students: StudentWithRisk[];
  checkIns: CheckInRecord[];
  onSelectStudent: (studentId: string) => void;
  onNavigateFilteredStudents: (filter: 'All' | RiskLevel) => void;
  onOpenCheckInQueue: () => void;
}

export function DashboardView({
  mentorName,
  metrics,
  trendData,
  students,
  checkIns,
  onSelectStudent,
  onNavigateFilteredStudents,
  onOpenCheckInQueue,
}: DashboardViewProps) {
  const checkInStudents = students.filter((s) => s.risk.level !== 'Normal');
  const contactedIds = new Set(checkIns.map((c) => c.studentId));

  const statCards: Array<{
    label: string;
    value: number;
    caption: string;
    valueColor: string;
    filter: 'All' | RiskLevel;
  }> = [
    {
      label: 'Total Students',
      value: metrics.totalStudents,
      caption: 'Monitored against own 30-day baseline',
      valueColor: 'text-slate-900',
      filter: 'All',
    },
    {
      label: 'Normal',
      value: metrics.normalCount,
      caption: 'Drift score 0–29 · Steady engagement',
      valueColor: 'text-emerald-700',
      filter: 'Normal',
    },
    {
      label: 'Needs Check-In',
      value: metrics.needsCheckInCount,
      caption: 'Drift score 30–59 · Informal outreach',
      valueColor: 'text-amber-700',
      filter: 'Needs Check-In',
    },
    {
      label: 'Priority Support',
      value: metrics.prioritySupportCount,
      caption: 'Drift score 60–100 · Check-in within 24h',
      valueColor: 'text-red-700',
      filter: 'Priority Support',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Good Morning, {mentorName}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Here is your daily early-warning summary across {metrics.totalStudents} assigned
            mentees. Every drift score compares each student to their own 30-day baseline.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCheckInQueue}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Review Check-In Queue</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* 4 KPI Stat Cards */}
      <section aria-label="Cohort statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigateFilteredStudents(card.filter)}
            className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-slate-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
          >
            <p className="text-sm font-medium text-slate-600">{card.label}</p>
            <p className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${card.valueColor}`}>
              {card.value}
            </p>
            <p className="mt-2 text-xs text-slate-500">{card.caption}</p>
          </button>
        ))}
      </section>

      {/* 30-Day Student Engagement Trend Chart */}
      <section
        aria-labelledby="engagement-trend-heading"
        className="bg-white rounded-xl border border-slate-200 p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
          <div>
            <h2 id="engagement-trend-heading" className="text-lg font-semibold text-slate-900">
              Student Engagement Trends (Last 30 Days)
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Comparing full cohort average against students currently flagged for check-in or priority support.
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
              <span>All 30 Students Avg</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-amber-600 inline-block" aria-hidden="true" />
              <span>Flagged Watchlist Avg</span>
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="cohortEngFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="watchEngFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D97706" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#D97706" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: '#64748B' }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
              />
              <YAxis
                domain={[35, 100]}
                tick={{ fontSize: 12, fill: '#64748B' }}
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
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
                formatter={(value, name) => [
                  `${value ?? 0}%`,
                  name === 'avgEngagement' ? 'Cohort Average' : 'Flagged Students Avg',
                ]}
              />
              <Area
                type="monotone"
                dataKey="avgEngagement"
                stroke="#2563EB"
                strokeWidth={2}
                fill="url(#cohortEngFill)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="priorityWatchAvg"
                stroke="#D97706"
                strokeWidth={2}
                fill="url(#watchEngFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Check-In Today Section */}
      <section aria-labelledby="checkin-today-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 id="checkin-today-heading" className="text-lg font-semibold text-slate-900">
              Check-In Today
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Students exhibiting meaningful personal baseline drift. Select any student to view
              trends, conversation guide, or submit a priority warm referral.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 font-mono tabular-nums whitespace-nowrap shrink-0">
            {checkInStudents.length} students prioritized
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checkInStudents.map((student) => {
            const hasCheckIn = contactedIds.has(student.id);
            const submittedCount = student.totalRecentAssignments - student.missingAssignments;
            return (
              <button
                key={student.id}
                type="button"
                onClick={() => onSelectStudent(student.id)}
                className="text-left bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer flex flex-col justify-between gap-4"
              >
                {/* Top row: Name + Meta + Risk Level */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-semibold text-slate-900 truncate">
                        {student.name}
                      </h3>
                      {hasCheckIn && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Checked In</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-slate-700">{student.rollNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{student.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>{student.year}</span>
                    </p>
                  </div>
                  <RiskIndicator level={student.risk.level} />
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-4 gap-3 pt-3 border-t border-slate-100">
                  <div>
                    <p className="text-xs text-slate-500">Attendance</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {student.currentAttendance}%
                    </p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      from {student.attendanceBaseline}%
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Assignments</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {submittedCount}/{student.totalRecentAssignments}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {student.missingAssignments} missing
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Engagement</p>
                    <p
                      className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${
                        student.engagementChange < 0 ? 'text-red-700' : 'text-emerald-700'
                      }`}
                    >
                      {student.engagementChange > 0
                        ? `+${student.engagementChange}%`
                        : `${student.engagementChange}%`}
                    </p>
                    <p className="text-[11px] text-slate-500">vs. baseline</p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Drift Score</p>
                    <p
                      className={`mt-0.5 font-mono text-sm font-semibold tabular-nums ${getScoreTextColor(
                        student.risk.level
                      )}`}
                    >
                      {student.risk.score}/100
                    </p>
                    <div className="mt-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getScoreBarColor(student.risk.level)}`}
                        style={{ width: `${student.risk.score}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Primary Reason & Action Cue */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-600 truncate">
                    {student.risk.reasons[0]?.summary}
                  </span>
                  <span className="font-semibold text-blue-700 whitespace-nowrap shrink-0 inline-flex items-center gap-1">
                    <span>View Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Transparent Framing Footer Notice */}
      <div className="flex items-start gap-2.5 text-xs text-slate-500 pt-2">
        <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          Silent Distress Radar provides demo early-warning engagement indicators to prompt timely
          faculty outreach. Drift scores are not a medical diagnosis or mental-health prediction.
        </p>
      </div>
    </div>
  );
}
