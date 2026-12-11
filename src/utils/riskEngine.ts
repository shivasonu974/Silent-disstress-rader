import type {
  DashboardMetrics,
  ReferralRecord,
  RiskAssessment,
  RiskLevel,
  RiskReason,
  Student,
  StudentWithRisk,
} from '../types';

export const RISK_THRESHOLDS = {
  NORMAL_MAX: 29,
  CHECKIN_MAX: 59,
} as const;

export const SIGNAL_MAX_POINTS = {
  ATTENDANCE: 40,
  ASSIGNMENTS: 30,
  ENGAGEMENT: 30,
} as const;

/**
 * Calculates a dynamic 0-100 Drift Score for a student compared strictly
 * against their own 30-day historical baseline (not class average).
 *
 * Scoring breakdown:
 * - Attendance drop vs own baseline: 1.2 pts per 1% drop, max 40 pts
 * - Missing assignments: 10 pts per missing assignment, max 30 pts
 * - Engagement drop vs own baseline: 0.6 pts per 1% drop, max 30 pts
 *
 * Risk categories:
 * - 0-29: Normal (Green)
 * - 30-59: Needs Check-In (Amber)
 * - 60-100: Priority Support (Red)
 */
export function calculateStudentRisk(student: Student): RiskAssessment {
  const attendanceDrop = Math.max(0, student.attendanceBaseline - student.currentAttendance);
  const engagementDrop = Math.max(0, -student.engagementChange);
  const missingCount = Math.max(0, student.missingAssignments);

  const attendanceScore = Math.min(
    SIGNAL_MAX_POINTS.ATTENDANCE,
    Math.round(attendanceDrop * 1.2)
  );
  const assignmentScore = Math.min(
    SIGNAL_MAX_POINTS.ASSIGNMENTS,
    missingCount * 10
  );
  const engagementScore = Math.min(
    SIGNAL_MAX_POINTS.ENGAGEMENT,
    Math.round(engagementDrop * 0.6)
  );

  const score = Math.min(100, attendanceScore + assignmentScore + engagementScore);

  let level: RiskLevel;
  if (score >= 60) {
    level = 'Priority Support';
  } else if (score >= 30) {
    level = 'Needs Check-In';
  } else {
    level = 'Normal';
  }

  const reasons: RiskReason[] = [];

  if (attendanceDrop > 0) {
    reasons.push({
      signal: 'Attendance',
      points: attendanceScore,
      maxPoints: SIGNAL_MAX_POINTS.ATTENDANCE,
      summary: `Attendance fell ${attendanceDrop}% below personal 30-day baseline (${student.attendanceBaseline}% to ${student.currentAttendance}%).`,
    });
  } else {
    reasons.push({
      signal: 'Attendance',
      points: 0,
      maxPoints: SIGNAL_MAX_POINTS.ATTENDANCE,
      summary: `Attendance is steady at ${student.currentAttendance}% against a ${student.attendanceBaseline}% personal baseline.`,
    });
  }

  if (missingCount > 0) {
    reasons.push({
      signal: 'Assignments',
      points: assignmentScore,
      maxPoints: SIGNAL_MAX_POINTS.ASSIGNMENTS,
      summary: `${missingCount} recent ${missingCount === 1 ? 'assignment' : 'assignments'} unsubmitted out of ${student.totalRecentAssignments} tracked.`,
    });
  } else {
    reasons.push({
      signal: 'Assignments',
      points: 0,
      maxPoints: SIGNAL_MAX_POINTS.ASSIGNMENTS,
      summary: `All ${student.totalRecentAssignments} recent coursework submissions are on track.`,
    });
  }

  if (engagementDrop > 0) {
    reasons.push({
      signal: 'Engagement',
      points: engagementScore,
      maxPoints: SIGNAL_MAX_POINTS.ENGAGEMENT,
      summary: `Academic portal and class engagement declined ${engagementDrop}% relative to their own 30-day baseline.`,
    });
  } else {
    const deltaLabel = student.engagementChange > 0 ? `+${student.engagementChange}%` : 'steady';
    reasons.push({
      signal: 'Engagement',
      points: 0,
      maxPoints: SIGNAL_MAX_POINTS.ENGAGEMENT,
      summary: `Academic engagement is ${deltaLabel} compared with their own 30-day baseline.`,
    });
  }

  let suggestedAction: string;
  if (level === 'Priority Support') {
    suggestedAction =
      'Schedule a 1-on-1 faculty mentor check-in within 24 hours. Use the supportive conversation guide and consider a Priority Warm Referral if the student requests counseling or academic accommodation.';
  } else if (level === 'Needs Check-In') {
    suggestedAction =
      'Reach out informally this week via email or after lecture to check workload balance and clarify upcoming assignment deadlines.';
  } else {
    suggestedAction =
      'Continue standard monthly mentoring touchpoints. No immediate outreach required.';
  }

  return {
    score,
    level,
    attendanceScore,
    assignmentScore,
    engagementScore,
    attendanceDrop,
    engagementDrop,
    reasons,
    suggestedAction,
  };
}

export function enrichStudentsWithRisk(students: Student[]): StudentWithRisk[] {
  return students
    .map((student) => ({
      ...student,
      risk: calculateStudentRisk(student),
    }))
    .sort((a, b) => b.risk.score - a.risk.score);
}

export function computeDashboardMetrics(
  students: StudentWithRisk[],
  referrals: ReferralRecord[]
): DashboardMetrics {
  const totalStudents = students.length;
  const normalCount = students.filter((s) => s.risk.level === 'Normal').length;
  const needsCheckInCount = students.filter((s) => s.risk.level === 'Needs Check-In').length;
  const prioritySupportCount = students.filter((s) => s.risk.level === 'Priority Support').length;
  const totalReferrals = referrals.length;
  const activeReferrals = referrals.filter((r) => r.status !== 'Resolved').length;

  const averageAttendance =
    totalStudents > 0
      ? Math.round(
          students.reduce((sum, s) => sum + s.currentAttendance, 0) / totalStudents
        )
      : 0;

  const averageEngagement =
    totalStudents > 0
      ? Math.round(
          students.reduce(
            (sum, s) =>
              sum + Math.max(0, Math.min(100, s.engagementBaseline + s.engagementChange)),
            0
          ) / totalStudents
        )
      : 0;

  return {
    totalStudents,
    normalCount,
    needsCheckInCount,
    prioritySupportCount,
    totalReferrals,
    activeReferrals,
    averageAttendance,
    averageEngagement,
  };
}

export function filterStudents(
  students: StudentWithRisk[],
  searchQuery: string,
  riskFilter: 'All' | RiskLevel
): StudentWithRisk[] {
  const q = searchQuery.trim().toLowerCase();
  return students.filter((student) => {
    const matchesRisk = riskFilter === 'All' || student.risk.level === riskFilter;
    if (!matchesRisk) return false;
    if (!q) return true;
    return (
      student.name.toLowerCase().includes(q) ||
      student.rollNumber.toLowerCase().includes(q) ||
      student.department.toLowerCase().includes(q) ||
      student.year.toLowerCase().includes(q)
    );
  });
}

export function generateReferralId(existingReferrals: ReferralRecord[]): string {
  const existingIds = new Set(existingReferrals.map((r) => r.id));
  let seq = existingReferrals.length + 1041;
  let candidate = `SDR-2026-${seq}`;
  while (existingIds.has(candidate)) {
    seq += 1;
    candidate = `SDR-2026-${seq}`;
  }
  return candidate;
}

export interface CohortTrendPoint {
  day: string;
  avgEngagement: number;
  avgAttendance: number;
  priorityWatchAvg: number;
}

export function computeCohortTrend(students: StudentWithRisk[]): CohortTrendPoint[] {
  if (students.length === 0) return [];
  const days = students[0].history.map((h) => h.day);
  const watchList = students.filter((s) => s.risk.level !== 'Normal');

  return days.map((day, idx) => {
    const avgEngagement = Math.round(
      students.reduce((sum, s) => sum + (s.history[idx]?.engagement ?? 0), 0) /
        students.length
    );
    const avgAttendance = Math.round(
      students.reduce((sum, s) => sum + (s.history[idx]?.attendance ?? 0), 0) /
        students.length
    );
    const priorityWatchAvg =
      watchList.length > 0
        ? Math.round(
            watchList.reduce((sum, s) => sum + (s.history[idx]?.engagement ?? 0), 0) /
              watchList.length
          )
        : avgEngagement;

    return {
      day,
      avgEngagement,
      avgAttendance,
      priorityWatchAvg,
    };
  });
}
