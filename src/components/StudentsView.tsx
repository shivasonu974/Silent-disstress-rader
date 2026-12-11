import React from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { RiskLevel, StudentWithRisk } from '../types';
import { filterStudents } from '../utils/riskEngine';
import { getScoreTextColor, RiskIndicator } from './RiskIndicator';

interface StudentsViewProps {
  students: StudentWithRisk[];
  searchQuery: string;
  riskFilter: 'All' | RiskLevel;
  onSearchChange: (q: string) => void;
  onRiskFilterChange: (filter: 'All' | RiskLevel) => void;
  onSelectStudent: (studentId: string) => void;
}

const FILTER_OPTIONS: Array<'All' | RiskLevel> = [
  'All',
  'Normal',
  'Needs Check-In',
  'Priority Support',
];

export function StudentsView({
  students,
  searchQuery,
  riskFilter,
  onSearchChange,
  onRiskFilterChange,
  onSelectStudent,
}: StudentsViewProps) {
  const filtered = filterStudents(students, searchQuery, riskFilter);

  const countFor = (filter: 'All' | RiskLevel) => {
    if (filter === 'All') return students.length;
    return students.filter((s) => s.risk.level === filter).length;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Students</h1>
        <p className="mt-1 text-sm text-slate-600">
          All {students.length} students assigned to your mentoring cohort, ranked by dynamic
          personal-baseline drift score.
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="student-search" className="sr-only">
            Search students by name, roll number, department, or year
          </label>
          <input
            id="student-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, roll number, or department..."
            className="w-full pl-10 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>

        <div
          role="group"
          aria-label="Filter students by risk category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = riskFilter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onRiskFilterChange(option)}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{option}</span>{' '}
                <span className="ml-1 font-mono text-[11px] text-slate-500 tabular-nums">
                  {countFor(option)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Student Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              No students match your current search or filter.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onRiskFilterChange('All');
              }}
              className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
            >
              Reset Search &amp; Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Dept &amp; Year</th>
                  <th className="py-3 px-4 text-right">Attendance</th>
                  <th className="py-3 px-4 text-right">Missing Asg.</th>
                  <th className="py-3 px-4 text-right">Engagement</th>
                  <th className="py-3 px-4 text-right">Drift Score</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(student.id)}
                        className="text-left group cursor-pointer focus:outline-none focus-visible:underline"
                      >
                        <p className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {student.name}
                        </p>
                        <p className="font-mono text-xs text-slate-500">{student.rollNumber}</p>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      <span>{student.department}</span>
                      <span className="text-slate-400 mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-600">{student.year}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className="font-medium text-slate-900">
                        {student.currentAttendance}%
                      </span>
                      <span className="text-xs text-slate-400 ml-1">
                        (base {student.attendanceBaseline}%)
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                      {student.missingAssignments}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-medium tabular-nums ${
                        student.engagementChange < 0
                          ? 'text-red-700'
                          : student.engagementChange > 0
                          ? 'text-emerald-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {student.engagementChange > 0
                        ? `+${student.engagementChange}%`
                        : `${student.engagementChange}%`}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${getScoreTextColor(
                        student.risk.level
                      )}`}
                    >
                      {student.risk.score}
                    </td>
                    <td className="py-3 px-4">
                      <RiskIndicator level={student.risk.level} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(student.id)}
                        aria-label={`View profile for ${student.name}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
