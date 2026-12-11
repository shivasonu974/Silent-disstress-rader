export type RiskLevel = 'Normal' | 'Needs Check-In' | 'Priority Support';

export type NavPage =
  | 'dashboard'
  | 'students'
  | 'checkin-today'
  | 'referrals'
  | 'reports'
  | 'settings';

export type ReferralStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Appointment Scheduled'
  | 'Resolved';

export type ReferralPriority = 'Priority' | 'High' | 'Standard';

export interface DailyMetricPoint {
  day: string;
  attendance: number;
  engagement: number;
}

export interface AssignmentItem {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  status: 'Submitted' | 'Late' | 'Missing';
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  department: 'CSE' | 'ECE' | 'IT' | 'ME' | 'EEE';
  year: '1st Year' | '2nd Year' | '3rd Year' | '4th Year';
  email: string;
  attendanceBaseline: number;
  currentAttendance: number;
  missingAssignments: number;
  totalRecentAssignments: number;
  engagementBaseline: number;
  engagementChange: number;
  lastActive: string;
  history: DailyMetricPoint[];
  assignments: AssignmentItem[];
}

export interface RiskReason {
  signal: 'Attendance' | 'Assignments' | 'Engagement';
  points: number;
  maxPoints: number;
  summary: string;
}

export interface RiskAssessment {
  score: number;
  level: RiskLevel;
  attendanceScore: number;
  assignmentScore: number;
  engagementScore: number;
  attendanceDrop: number;
  engagementDrop: number;
  reasons: RiskReason[];
  suggestedAction: string;
}

export interface StudentWithRisk extends Student {
  risk: RiskAssessment;
}

export interface CheckInRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  mentorName: string;
  date: string;
  studentContacted: boolean;
  needsAcademicSupport: boolean;
  requestedCounseling: boolean;
  followUpRequired: boolean;
  notes: string;
}

export interface ReferralRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  reason: string;
  priority: ReferralPriority;
  mentorNotes: string;
  preferredDate: string;
  submittedAt: string;
  status: ReferralStatus;
  mentorName: string;
}

export interface MentorSettings {
  mentorName: string;
  mentorEmail: string;
  department: string;
  institution: string;
  dailyDigestEnabled: boolean;
  priorityAlertEnabled: boolean;
  weeklySummaryEnabled: boolean;
}

export interface DashboardMetrics {
  totalStudents: number;
  normalCount: number;
  needsCheckInCount: number;
  prioritySupportCount: number;
  totalReferrals: number;
  activeReferrals: number;
  averageAttendance: number;
  averageEngagement: number;
}
