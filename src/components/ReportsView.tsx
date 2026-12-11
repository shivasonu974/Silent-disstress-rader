import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  CheckInRecord,
  DashboardMetrics,
  ReferralRecord,
  StudentWithRisk,
} from '../types';
import type { CohortTrendPoint } from '../utils/riskEngine';

interface ReportsViewProps {
  metrics: DashboardMetrics;
  trendData: CohortTrendPoint[];
  students: StudentWithRisk[];
  checkIns: CheckInRecord[];
  referrals: ReferralRecord[];
}

export function ReportsView({
  metrics,
  trendData,
  students,
  checkIns,
  referrals,
}: ReportsViewProps) {
  const priorityReferralsCount = referrals.filter((r) => r.priority === 'Priority').length;

  const distributionData = [
    { name: 'Normal', count: metrics.normalCount, color: '#16A34A' },
    { name: 'Needs Check-In', count: metrics.needsCheckInCount, color: '#D97706' },
    { name: 'Priority Support', count: metrics.prioritySupportCount, color: '#DC2626' },
  ];

  const departments = Array.from(new Set(students.map((s) => s.department))).sort();
  const departmentSummary = departments.map((dept) => {
    const group = students.filter((s) => s.department === dept);
    const avgAtt = Math.round(
      group.reduce((sum, s) => sum + s.currentAttendance, 0) / group.length
    );
    const avgEng = Math.round(
      group.reduce(
        (sum, s) => sum + Math.max(0, Math.min(100, s.engagementBaseline + s.engagementChange)),
        0
      ) / group.length
    );
    const flagged = group.filter((s) => s.risk.level !== 'Normal').length;
    return {
      department: dept,
      total: group.length,
      avgAtt,
      avgEng,
      flagged,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-600">
          Cohort engagement health, outreach coverage, and referral volume across your mentoring
          caseload.
        </p>
      </div>

      {/* Report Summary Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm font-medium text-slate-600">Total Students Monitored</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {metrics.totalStudents}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            Avg attendance {metrics.averageAttendance}%
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm font-medium text-slate-600">Normal Students</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-emerald-700 tabular-nums">
            {metrics.normalCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {Math.round((metrics.normalCount / Math.max(1, metrics.totalStudents)) * 100)}% of
            cohort steady
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm font-medium text-slate-600">Students Needing Check-Ins</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-amber-700 tabular-nums">
            {metrics.needsCheckInCount + metrics.prioritySupportCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {metrics.needsCheckInCount} check-in · {metrics.prioritySupportCount} priority ·{' '}
            {checkIns.length} logged
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm font-medium text-slate-600">Priority Referrals</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-red-700 tabular-nums">
            {priorityReferralsCount}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {referrals.length} total referrals submitted
          </p>
        </div>
      </section>

      {/* Two Charts: Overall Engagement Trend & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Overall Engagement Trend (Last 30 Days)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Cohort average engagement and attendance tracked across 30 students.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
                <span>Engagement</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 border-t-2 border-dashed border-slate-800 inline-block" aria-hidden="true" />
                <span>Attendance</span>
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="reportEngFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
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
                  domain={[50, 100]}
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
                  }}
                  formatter={(value, name) => [
                    `${value ?? 0}%`,
                    name === 'avgEngagement' ? 'Avg Engagement' : 'Avg Attendance',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="avgEngagement"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#reportEngFill)"
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="avgAttendance"
                  stroke="#0F172A"
                  strokeWidth={1.75}
                  fill="none"
                  strokeDasharray="4 4"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Student Support Tier Distribution
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Dynamic breakdown by personal-baseline drift category.
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distributionData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  interval={0}
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value ?? 0} students`, 'Count']}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={false}>
                  {distributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Department Overview Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Department Summary</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Department</th>
                <th className="py-3 px-6 text-right">Students</th>
                <th className="py-3 px-6 text-right">Avg Attendance</th>
                <th className="py-3 px-6 text-right">Avg Engagement</th>
                <th className="py-3 px-6 text-right">Flagged for Check-In</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {departmentSummary.map((row) => (
                <tr key={row.department} className="hover:bg-slate-50/70">
                  <td className="py-3 px-6 font-semibold text-slate-900">{row.department}</td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-700">
                    {row.total}
                  </td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-700">
                    {row.avgAtt}%
                  </td>
                  <td className="py-3 px-6 text-right font-mono tabular-nums text-slate-700">
                    {row.avgEng}%
                  </td>
                  <td className="py-3 px-6 text-right font-mono font-semibold tabular-nums text-amber-700">
                    {row.flagged}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
