import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_STUDENTS, INITIAL_REFERRALS } from '../data/demoStudents';
import {
  calculateStudentRisk,
  computeCohortTrend,
  computeDashboardMetrics,
  enrichStudentsWithRisk,
  filterStudents,
  generateReferralId,
} from './riskEngine';

test('Aarav Kumar drift score matches personal-baseline scoring rules', () => {
  const aarav = DEMO_STUDENTS.find((s) => s.name === 'Aarav Kumar');
  assert.ok(aarav, 'Aarav Kumar must exist in demo dataset');
  assert.equal(aarav.department, 'CSE');
  assert.equal(aarav.year, '2nd Year');
  assert.equal(aarav.attendanceBaseline, 85);
  assert.equal(aarav.currentAttendance, 55);
  assert.equal(aarav.missingAssignments, 2);
  assert.equal(aarav.engagementChange, -35);

  const risk = calculateStudentRisk(aarav);
  // Attendance drop: 30% * 1.2 = 36 (<= 40)
  // Missing assignments: 2 * 10 = 20 (<= 30)
  // Engagement drop: 35% * 0.6 = 21 (<= 30)
  assert.equal(risk.attendanceScore, 36);
  assert.equal(risk.assignmentScore, 20);
  assert.equal(risk.engagementScore, 21);
  assert.equal(risk.score, 77);
  assert.equal(risk.level, 'Priority Support');
  assert.equal(risk.reasons.length, 3);
});

test('Signal scoring respects 40/30/30 maximum caps and 0-100 bounds', () => {
  const extremeStudent = {
    ...DEMO_STUDENTS[0],
    attendanceBaseline: 95,
    currentAttendance: 20, // 75% drop -> capped at 40
    missingAssignments: 6, // capped at 30
    engagementChange: -80, // capped at 30
  };
  const risk = calculateStudentRisk(extremeStudent);
  assert.equal(risk.attendanceScore, 40);
  assert.equal(risk.assignmentScore, 30);
  assert.equal(risk.engagementScore, 30);
  assert.equal(risk.score, 100);
  assert.equal(risk.level, 'Priority Support');
});

test('Improving or stable student scores 0 and is categorized as Normal', () => {
  const improvingStudent = {
    ...DEMO_STUDENTS[0],
    attendanceBaseline: 85,
    currentAttendance: 92,
    missingAssignments: 0,
    engagementChange: 8,
  };
  const risk = calculateStudentRisk(improvingStudent);
  assert.equal(risk.score, 0);
  assert.equal(risk.level, 'Normal');
});

test('Demo cohort of 30 students dynamically produces exact 22 Normal, 6 Needs Check-In, 2 Priority Support', () => {
  const enriched = enrichStudentsWithRisk(DEMO_STUDENTS);
  const metrics = computeDashboardMetrics(enriched, INITIAL_REFERRALS);

  assert.equal(metrics.totalStudents, 30);
  assert.equal(metrics.normalCount, 22);
  assert.equal(metrics.needsCheckInCount, 6);
  assert.equal(metrics.prioritySupportCount, 2);
  // Aarav Kumar must rank #1 highest drift score
  assert.equal(enriched[0].name, 'Aarav Kumar');
});

test('Search and risk filters narrow student directory accurately', () => {
  const enriched = enrichStudentsWithRisk(DEMO_STUDENTS);
  assert.equal(filterStudents(enriched, 'aarav', 'All').length, 1);
  assert.equal(filterStudents(enriched, '', 'Priority Support').length, 2);
  assert.equal(filterStudents(enriched, '', 'Needs Check-In').length, 6);
  assert.equal(filterStudents(enriched, '', 'Normal').length, 22);
  assert.equal(filterStudents(enriched, 'CS23B014', 'Priority Support').length, 1);
  assert.equal(filterStudents(enriched, 'CS23B014', 'Normal').length, 0);
});

test('Referral ID generator creates unique sequential IDs', () => {
  const id1 = generateReferralId(INITIAL_REFERRALS);
  assert.match(id1, /^SDR-2026-\d+$/);
  assert.ok(!INITIAL_REFERRALS.some((r) => r.id === id1));
});

test('Cohort 30-day engagement trend aggregates across all students', () => {
  const enriched = enrichStudentsWithRisk(DEMO_STUDENTS);
  const trend = computeCohortTrend(enriched);
  assert.equal(trend.length, 11);
  assert.ok(trend[0].avgEngagement > 0);
  assert.ok(trend[trend.length - 1].priorityWatchAvg < trend[0].priorityWatchAvg);
});
