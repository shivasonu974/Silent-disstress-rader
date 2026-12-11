import type {
  AssignmentItem,
  CheckInRecord,
  DailyMetricPoint,
  MentorSettings,
  ReferralRecord,
  Student,
} from '../types';

const DAY_LABELS = [
  'Day 1',
  'Day 4',
  'Day 7',
  'Day 10',
  'Day 13',
  'Day 16',
  'Day 19',
  'Day 22',
  'Day 25',
  'Day 28',
  'Day 30',
];

function buildHistory(
  attBase: number,
  attCurr: number,
  engBase: number,
  engChange: number,
  seed: number
): DailyMetricPoint[] {
  const engEnd = Math.max(15, Math.min(98, engBase + engChange));
  return DAY_LABELS.map((day, i) => {
    const t = i / (DAY_LABELS.length - 1);
    // Smooth curve that stays near baseline for first ~35% of window then drifts realistically
    const curve = t < 0.35 ? t * 0.25 : 0.0875 + ((t - 0.35) / 0.65) * 0.9125;
    const wobble = ((seed * (i + 3)) % 5) - 2;
    const attendance =
      i === DAY_LABELS.length - 1
        ? attCurr
        : Math.max(20, Math.min(100, Math.round(attBase + (attCurr - attBase) * curve + wobble * 0.6)));
    const engagement =
      i === DAY_LABELS.length - 1
        ? engEnd
        : Math.max(15, Math.min(100, Math.round(engBase + (engEnd - engBase) * curve + wobble * 0.8)));

    return { day, attendance, engagement };
  });
}

function buildAssignments(
  studentId: string,
  department: Student['department'],
  missingCount: number
): AssignmentItem[] {
  const courseMap: Record<Student['department'], [string, string, string, string]> = {
    CSE: ['CS204 Data Structures', 'CS208 Operating Systems', 'CS211 Discrete Math', 'CS215 Software Lab'],
    ECE: ['EC201 Signals & Systems', 'EC205 Digital Circuits', 'EC210 Microprocessors', 'EC214 Analog Lab'],
    IT: ['IT202 Database Systems', 'IT206 Web Engineering', 'IT209 Computer Networks', 'IT212 Systems Lab'],
    ME: ['ME203 Thermodynamics', 'ME207 Fluid Mechanics', 'ME211 CAD Modeling', 'ME215 Workshop Lab'],
    EEE: ['EE204 Power Electronics', 'EE208 Control Systems', 'EE212 Circuit Theory', 'EE216 Machines Lab'],
  };

  const titles = [
    'Lab Report 04: Performance Analysis',
    'Problem Set 05: Core Concepts',
    'Mid-Term Case Submission',
    'Weekly Implementation Exercise',
  ];

  const dates = ['Nov 18', 'Nov 24', 'Dec 01', 'Dec 08'];
  const courses = courseMap[department];

  return titles.map((title, idx) => {
    // Mark the most recent items as missing when missingCount > 0
    const isMissing = idx >= titles.length - missingCount;
    const isLate = !isMissing && missingCount > 0 && idx === titles.length - missingCount - 1;
    return {
      id: `${studentId}-asg-${idx + 1}`,
      title,
      course: courses[idx],
      dueDate: dates[idx],
      status: isMissing ? 'Missing' : isLate ? 'Late' : 'Submitted',
    };
  });
}

interface RawStudentSeed {
  id: string;
  name: string;
  rollNumber: string;
  department: Student['department'];
  year: Student['year'];
  attendanceBaseline: number;
  currentAttendance: number;
  missingAssignments: number;
  engagementBaseline: number;
  engagementChange: number;
  lastActive: string;
}

/**
 * 30 fictional students mentored by Prof. Ravi.
 * Dynamic Drift Score distribution:
 * - Priority Support (60-100): 2 students (Aarav Kumar [77], Meera Nair [65])
 * - Needs Check-In (30-59): 6 students
 * - Normal (0-29): 22 students
 */
const RAW_STUDENTS: RawStudentSeed[] = [
  // --- PRIORITY SUPPORT (2 students) ---
  {
    id: 'stu-01',
    name: 'Aarav Kumar',
    rollNumber: 'CS23B014',
    department: 'CSE',
    year: '2nd Year',
    attendanceBaseline: 85,
    currentAttendance: 55,
    missingAssignments: 2,
    engagementBaseline: 82,
    engagementChange: -35,
    lastActive: '5 days ago',
  },
  {
    id: 'stu-02',
    name: 'Meera Nair',
    rollNumber: 'EC23B029',
    department: 'ECE',
    year: '2nd Year',
    attendanceBaseline: 84,
    currentAttendance: 60,
    missingAssignments: 2,
    engagementBaseline: 80,
    engagementChange: -26,
    lastActive: '4 days ago',
  },

  // --- NEEDS CHECK-IN (6 students) ---
  {
    id: 'stu-03',
    name: 'Rohan Deshmukh',
    rollNumber: 'CS23B041',
    department: 'CSE',
    year: '2nd Year',
    attendanceBaseline: 88,
    currentAttendance: 71,
    missingAssignments: 2,
    engagementBaseline: 84,
    engagementChange: -22,
    lastActive: '3 days ago',
  },
  {
    id: 'stu-04',
    name: 'Sneha Kulkarni',
    rollNumber: 'IT22B018',
    department: 'IT',
    year: '3rd Year',
    attendanceBaseline: 90,
    currentAttendance: 76,
    missingAssignments: 1,
    engagementBaseline: 86,
    engagementChange: -24,
    lastActive: '2 days ago',
  },
  {
    id: 'stu-05',
    name: 'Karthik Subramanian',
    rollNumber: 'ME23B009',
    department: 'ME',
    year: '2nd Year',
    attendanceBaseline: 82,
    currentAttendance: 68,
    missingAssignments: 1,
    engagementBaseline: 78,
    engagementChange: -20,
    lastActive: '3 days ago',
  },
  {
    id: 'stu-06',
    name: 'Divya Menon',
    rollNumber: 'CS22B052',
    department: 'CSE',
    year: '3rd Year',
    attendanceBaseline: 86,
    currentAttendance: 74,
    missingAssignments: 1,
    engagementBaseline: 81,
    engagementChange: -18,
    lastActive: '2 days ago',
  },
  {
    id: 'stu-07',
    name: 'Siddharth Verma',
    rollNumber: 'EE23B017',
    department: 'EEE',
    year: '2nd Year',
    attendanceBaseline: 80,
    currentAttendance: 69,
    missingAssignments: 1,
    engagementBaseline: 75,
    engagementChange: -16,
    lastActive: '2 days ago',
  },
  {
    id: 'stu-08',
    name: 'Ananya Chatterjee',
    rollNumber: 'EC22B034',
    department: 'ECE',
    year: '3rd Year',
    attendanceBaseline: 91,
    currentAttendance: 80,
    missingAssignments: 1,
    engagementBaseline: 88,
    engagementChange: -15,
    lastActive: '1 day ago',
  },

  // --- NORMAL (22 students) ---
  {
    id: 'stu-09',
    name: 'Vikram Joshi',
    rollNumber: 'CS23B003',
    department: 'CSE',
    year: '2nd Year',
    attendanceBaseline: 87,
    currentAttendance: 82,
    missingAssignments: 1,
    engagementBaseline: 83,
    engagementChange: -8,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-10',
    name: 'Priya Sharma',
    rollNumber: 'CS23B019',
    department: 'CSE',
    year: '2nd Year',
    attendanceBaseline: 93,
    currentAttendance: 94,
    missingAssignments: 0,
    engagementBaseline: 91,
    engagementChange: 4,
    lastActive: 'Today',
  },
  {
    id: 'stu-11',
    name: 'Arjun Patel',
    rollNumber: 'IT23B011',
    department: 'IT',
    year: '2nd Year',
    attendanceBaseline: 84,
    currentAttendance: 82,
    missingAssignments: 0,
    engagementBaseline: 79,
    engagementChange: -3,
    lastActive: 'Today',
  },
  {
    id: 'stu-12',
    name: 'Neha Reddy',
    rollNumber: 'EC23B006',
    department: 'ECE',
    year: '2nd Year',
    attendanceBaseline: 89,
    currentAttendance: 88,
    missingAssignments: 0,
    engagementBaseline: 85,
    engagementChange: 2,
    lastActive: 'Today',
  },
  {
    id: 'stu-13',
    name: 'Aditya Rao',
    rollNumber: 'CS22B027',
    department: 'CSE',
    year: '3rd Year',
    attendanceBaseline: 81,
    currentAttendance: 77,
    missingAssignments: 1,
    engagementBaseline: 77,
    engagementChange: -10,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-14',
    name: 'Ishita Banerjee',
    rollNumber: 'IT22B044',
    department: 'IT',
    year: '3rd Year',
    attendanceBaseline: 92,
    currentAttendance: 91,
    missingAssignments: 0,
    engagementBaseline: 89,
    engagementChange: 3,
    lastActive: 'Today',
  },
  {
    id: 'stu-15',
    name: 'Rahul Malhotra',
    rollNumber: 'ME22B015',
    department: 'ME',
    year: '3rd Year',
    attendanceBaseline: 79,
    currentAttendance: 78,
    missingAssignments: 0,
    engagementBaseline: 74,
    engagementChange: -4,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-16',
    name: 'Kavya Krishnan',
    rollNumber: 'CS23B028',
    department: 'CSE',
    year: '2nd Year',
    attendanceBaseline: 95,
    currentAttendance: 96,
    missingAssignments: 0,
    engagementBaseline: 94,
    engagementChange: 5,
    lastActive: 'Today',
  },
  {
    id: 'stu-17',
    name: 'Nikhil Gupta',
    rollNumber: 'EE22B021',
    department: 'EEE',
    year: '3rd Year',
    attendanceBaseline: 83,
    currentAttendance: 80,
    missingAssignments: 0,
    engagementBaseline: 80,
    engagementChange: -6,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-18',
    name: 'Pooja Iyer',
    rollNumber: 'CS21B008',
    department: 'CSE',
    year: '4th Year',
    attendanceBaseline: 88,
    currentAttendance: 89,
    missingAssignments: 0,
    engagementBaseline: 86,
    engagementChange: 2,
    lastActive: 'Today',
  },
  {
    id: 'stu-19',
    name: 'Devansh Mehta',
    rollNumber: 'IT23B032',
    department: 'IT',
    year: '2nd Year',
    attendanceBaseline: 85,
    currentAttendance: 81,
    missingAssignments: 0,
    engagementBaseline: 82,
    engagementChange: -7,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-20',
    name: 'Tanvi Kapoor',
    rollNumber: 'EC23B040',
    department: 'ECE',
    year: '2nd Year',
    attendanceBaseline: 90,
    currentAttendance: 92,
    missingAssignments: 0,
    engagementBaseline: 88,
    engagementChange: 4,
    lastActive: 'Today',
  },
  {
    id: 'stu-21',
    name: 'Varun Saxena',
    rollNumber: 'ME23B023',
    department: 'ME',
    year: '2nd Year',
    attendanceBaseline: 78,
    currentAttendance: 74,
    missingAssignments: 1,
    engagementBaseline: 75,
    engagementChange: -9,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-22',
    name: 'Riya Agarwal',
    rollNumber: 'CS24B012',
    department: 'CSE',
    year: '1st Year',
    attendanceBaseline: 91,
    currentAttendance: 90,
    missingAssignments: 0,
    engagementBaseline: 87,
    engagementChange: 1,
    lastActive: 'Today',
  },
  {
    id: 'stu-23',
    name: 'Harshvardhan Singh',
    rollNumber: 'EE23B005',
    department: 'EEE',
    year: '2nd Year',
    attendanceBaseline: 82,
    currentAttendance: 84,
    missingAssignments: 0,
    engagementBaseline: 79,
    engagementChange: 3,
    lastActive: 'Today',
  },
  {
    id: 'stu-24',
    name: 'Shruti Tiwari',
    rollNumber: 'IT21B019',
    department: 'IT',
    year: '4th Year',
    attendanceBaseline: 89,
    currentAttendance: 87,
    missingAssignments: 0,
    engagementBaseline: 85,
    engagementChange: -2,
    lastActive: 'Today',
  },
  {
    id: 'stu-25',
    name: 'Pranav Gokhale',
    rollNumber: 'CS23B036',
    department: 'CSE',
    year: '2nd Year',
    attendanceBaseline: 86,
    currentAttendance: 85,
    missingAssignments: 0,
    engagementBaseline: 84,
    engagementChange: 0,
    lastActive: 'Today',
  },
  {
    id: 'stu-26',
    name: 'Aishwarya Pillai',
    rollNumber: 'EC22B013',
    department: 'ECE',
    year: '3rd Year',
    attendanceBaseline: 94,
    currentAttendance: 93,
    missingAssignments: 0,
    engagementBaseline: 90,
    engagementChange: 2,
    lastActive: 'Today',
  },
  {
    id: 'stu-27',
    name: 'Manish Choudhary',
    rollNumber: 'ME21B031',
    department: 'ME',
    year: '4th Year',
    attendanceBaseline: 80,
    currentAttendance: 77,
    missingAssignments: 0,
    engagementBaseline: 76,
    engagementChange: -5,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-28',
    name: 'Nandini Bose',
    rollNumber: 'CS24B025',
    department: 'CSE',
    year: '1st Year',
    attendanceBaseline: 92,
    currentAttendance: 94,
    missingAssignments: 0,
    engagementBaseline: 90,
    engagementChange: 6,
    lastActive: 'Today',
  },
  {
    id: 'stu-29',
    name: 'Saurabh Mishra',
    rollNumber: 'IT23B007',
    department: 'IT',
    year: '2nd Year',
    attendanceBaseline: 83,
    currentAttendance: 79,
    missingAssignments: 1,
    engagementBaseline: 78,
    engagementChange: -8,
    lastActive: 'Yesterday',
  },
  {
    id: 'stu-30',
    name: 'Deepika Venkatesh',
    rollNumber: 'EE24B016',
    department: 'EEE',
    year: '1st Year',
    attendanceBaseline: 88,
    currentAttendance: 90,
    missingAssignments: 0,
    engagementBaseline: 86,
    engagementChange: 3,
    lastActive: 'Today',
  },
];

export const DEMO_STUDENTS: Student[] = RAW_STUDENTS.map((raw, idx) => {
  const emailHandle = raw.name.toLowerCase().replace(/[^a-z]+/g, '.');
  return {
    ...raw,
    email: `${emailHandle}@college.edu`,
    totalRecentAssignments: 4,
    history: buildHistory(
      raw.attendanceBaseline,
      raw.currentAttendance,
      raw.engagementBaseline,
      raw.engagementChange,
      idx + 1
    ),
    assignments: buildAssignments(raw.id, raw.department, raw.missingAssignments),
  };
});

export const INITIAL_CHECKINS: CheckInRecord[] = [
  {
    id: 'chk-1001',
    studentId: 'stu-03',
    studentName: 'Rohan Deshmukh',
    rollNumber: 'CS23B041',
    mentorName: 'Prof. Ravi',
    date: '2026-12-09',
    studentContacted: true,
    needsAcademicSupport: true,
    requestedCounseling: false,
    followUpRequired: true,
    notes: 'Discussed missed lab submissions; arranged peer study group for CS204.',
  },
];

export const INITIAL_REFERRALS: ReferralRecord[] = [
  {
    id: 'SDR-2026-1039',
    studentId: 'stu-02',
    studentName: 'Meera Nair',
    rollNumber: 'EC23B029',
    reason: 'Sustained attendance drop (24% below personal baseline) and two missed circuit labs',
    priority: 'Priority',
    mentorNotes: 'Student expressed feeling overwhelmed balancing lab schedules and family travel. Requested early counseling guidance.',
    preferredDate: '2026-12-12',
    submittedAt: '2026-12-10',
    status: 'Under Review',
    mentorName: 'Prof. Ravi',
  },
  {
    id: 'SDR-2026-1034',
    studentId: 'stu-04',
    studentName: 'Sneha Kulkarni',
    rollNumber: 'IT22B018',
    reason: 'Academic workload stress prior to project milestone',
    priority: 'Standard',
    mentorNotes: 'Warm handoff to academic advisor for time-management coaching.',
    preferredDate: '2026-12-06',
    submittedAt: '2026-12-04',
    status: 'Resolved',
    mentorName: 'Prof. Ravi',
  },
];

export const DEFAULT_SETTINGS: MentorSettings = {
  mentorName: 'Prof. Ravi',
  mentorEmail: 'ravi@college.edu',
  department: 'Computer Science & Engineering',
  institution: 'Institute of Technology — Student Success Office',
  dailyDigestEnabled: true,
  priorityAlertEnabled: true,
  weeklySummaryEnabled: true,
};
