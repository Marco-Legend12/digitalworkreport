import { stripLargeFileDataForStorage } from './fileStorage';

export const STORAGE_KEY = 'mentormark_report_v1';
const AUTH_KEY = 'mentormark_auth_v1';
const AUTH_SESSION_KEY = 'mentormark_session_auth_v1';
export const COHORT_REPORTS_KEY = 'mentormark_cohort_reports_v1';

export function calculateEndDate(startDateStr, numWeeks) {
  if (!startDateStr || !numWeeks) return '';
  const start = new Date(startDateStr);
  if (isNaN(start.getTime())) return '';
  const end = new Date(start);
  end.setDate(end.getDate() + (numWeeks * 7 - 1));
  return end.toISOString().split('T')[0];
}

export function generateSchedule(startDateStr, numWeeks = 4, scheduleType = '5_days') {
  if (!startDateStr) return [];
  const weeks = [];
  const start = new Date(startDateStr);
  if (isNaN(start.getTime())) return [];

  const daysPerWeek = scheduleType === '7_days' ? 7 : (scheduleType === '6_days' ? 6 : 5);
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  let currentDate = new Date(start);

  for (let w = 1; w <= numWeeks; w++) {
    const days = [];
    
    if (scheduleType === '5_days' && currentDate.getDay() === 0) {
      currentDate.setDate(currentDate.getDate() + 1);
    } else if (scheduleType === '5_days' && currentDate.getDay() === 6) {
      currentDate.setDate(currentDate.getDate() + 2);
    }

    const weekStartDate = currentDate.toISOString().split('T')[0];

    for (let d = 0; d < daysPerWeek; d++) {
      if (scheduleType === '5_days') {
        while (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
          currentDate.setDate(currentDate.getDate() + 1);
        }
      } else if (scheduleType === '6_days') {
        while (currentDate.getDay() === 0) {
          currentDate.setDate(currentDate.getDate() + 1);
        }
      }

      const dateStr = currentDate.toISOString().split('T')[0];
      const dayName = dayNames[currentDate.getDay()];

      days.push({
        id: `d_${w}_${d + 1}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        dayNumber: d + 1,
        dayName: dayName,
        date: dateStr,
        taskDescription: '',
        status: 'In Progress'
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    const weekEndDate = days[days.length - 1]?.date || weekStartDate;

    weeks.push({
      id: `week_${w}`,
      weekNumber: w,
      startDate: weekStartDate,
      endDate: weekEndDate,
      days: days
    });
  }

  return weeks;
}

export const DEFAULT_FORMAT_CONFIG = {
  institutionName: "DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING",
  mainTitle: "INTERNSHIP WEEKLY & DAILY WORK PROGRESS REPORT",
  subtitle: "Continuous Academic Evaluation & Industry Mentorship Record",
  declaration: "This is to certify that the student has completed the above logged training activities under designated supervision.",
  showWeekColumn: true,
  showHoursColumn: false,
  showStatusColumn: true,
  showSignatureColumn: true,
  collegeTemplateFile: null
};

export const initialReportData = {
  id: 'rep_aarav_sharma',
  studentName: '',
  enrollmentNumber: '',
  companyName: '',
  externalMentorName: '',
  internalGuideName: '',
  course: 'B.Tech Computer Science & Engineering',
  technology: 'Web Development (HTML, CSS, JavaScript & React)',
  startDate: '',
  endDate: '',
  isOngoing: true,
  ongoingExpectedEnd: 'May 2027',
  reportMonth: 'Month 1',
  scheduleType: '5_days',
  formatMode: 'default',
  customFormatConfig: DEFAULT_FORMAT_CONFIG,
  weeks: [
    {
      id: 'week_1',
      weekNumber: 1,
      startDate: '',
      endDate: '',
      days: [
        { id: 'd1_1', dayNumber: 1, dayName: 'Monday', date: '', taskDescription: '', status: 'In Progress' },
        { id: 'd1_2', dayNumber: 2, dayName: 'Tuesday', date: '', taskDescription: '', status: 'In Progress' },
        { id: 'd1_3', dayNumber: 3, dayName: 'Wednesday', date: '', taskDescription: '', status: 'In Progress' },
        { id: 'd1_4', dayNumber: 4, dayName: 'Thursday', date: '', taskDescription: '', status: 'In Progress' },
        { id: 'd1_5', dayNumber: 5, dayName: 'Friday', date: '', taskDescription: '', status: 'In Progress' }
      ]
    }
  ],
  workflowStatus: 'Draft',
  correctionNote: '',
  correctionDate: null,
  mentorSignature: null,
  mentorSignerName: '',
  signedDate: null
};

export const sampleReportData = {
  id: 'rep_aarav_sharma',
  studentName: 'Aarav Sharma',
  enrollmentNumber: 'EN2024CS0892',
  companyName: 'Nexora Tech Solutions Pvt. Ltd.',
  externalMentorName: 'Dr. Rajesh Deshmukh',
  internalGuideName: 'Prof. Anjali Verma',
  course: 'B.Tech Computer Science & Engineering',
  technology: 'HTML, CSS, JavaScript & React (In Progress)',
  startDate: '2026-05-04',
  endDate: '2026-05-29',
  isOngoing: true,
  ongoingExpectedEnd: 'May 2027',
  reportMonth: 'Month 1 (May 2026)',
  scheduleType: '5_days',
  formatMode: 'default',
  customFormatConfig: DEFAULT_FORMAT_CONFIG,
  weeks: [
    {
      id: 'week_1',
      weekNumber: 1,
      startDate: '2026-05-04',
      endDate: '2026-05-08',
      days: [
        { id: 'd1_1', dayNumber: 1, dayName: 'Monday', date: '2026-05-04', taskDescription: 'Learned HTML basics: structure, doctype, head, body, headings, and paragraphs.', status: 'Completed' },
        { id: 'd1_2', dayNumber: 2, dayName: 'Tuesday', date: '2026-05-05', taskDescription: 'Created web pages with HTML lists, anchor links, images, and audio/video elements.', status: 'Completed' },
        { id: 'd1_3', dayNumber: 3, dayName: 'Wednesday', date: '2026-05-06', taskDescription: 'Practiced HTML tables and created student admission forms with various input types.', status: 'Completed' },
        { id: 'd1_4', dayNumber: 4, dayName: 'Thursday', date: '2026-05-07', taskDescription: 'Explored semantic HTML5 tags including header, nav, section, article, and footer.', status: 'Completed' },
        { id: 'd1_5', dayNumber: 5, dayName: 'Friday', date: '2026-05-08', taskDescription: 'Built a multi-page personal portfolio skeleton using pure semantic HTML.', status: 'Completed' }
      ]
    },
    {
      id: 'week_2',
      weekNumber: 2,
      startDate: '2026-05-11',
      endDate: '2026-05-15',
      days: [
        { id: 'd2_1', dayNumber: 1, dayName: 'Monday', date: '2026-05-11', taskDescription: 'Started CSS: learned selectors, colors, typography, and styling text elements.', status: 'Completed' },
        { id: 'd2_2', dayNumber: 2, dayName: 'Tuesday', date: '2026-05-12', taskDescription: 'Understood the CSS Box Model: margins, borders, padding, and content dimensions.', status: 'Completed' },
        { id: 'd2_3', dayNumber: 3, dayName: 'Wednesday', date: '2026-05-13', taskDescription: 'Learned CSS Flexbox layout: justify-content, align-items, and flex-direction.', status: 'Completed' },
        { id: 'd2_4', dayNumber: 4, dayName: 'Thursday', date: '2026-05-14', taskDescription: 'Designed navigation bars, cards, and buttons using Flexbox and hover effects.', status: 'Completed' },
        { id: 'd2_5', dayNumber: 5, dayName: 'Friday', date: '2026-05-15', taskDescription: 'Applied CSS media queries to make portfolio pages responsive on mobile devices.', status: 'Completed' }
      ]
    },
    {
      id: 'week_3',
      weekNumber: 3,
      startDate: '2026-05-18',
      endDate: '2026-05-22',
      days: [
        { id: 'd3_1', dayNumber: 1, dayName: 'Monday', date: '2026-05-18', taskDescription: 'Started JavaScript basics: variables (let/const), data types, and console operations.', status: 'Completed' },
        { id: 'd3_2', dayNumber: 2, dayName: 'Tuesday', date: '2026-05-19', taskDescription: 'Learned JS conditional statements (if/else), loops, and basic arithmetic functions.', status: 'Completed' },
        { id: 'd3_3', dayNumber: 3, dayName: 'Wednesday', date: '2026-05-20', taskDescription: 'Explored DOM manipulation: document.getElementById, querySelector, and innerHTML.', status: 'Completed' },
        { id: 'd3_4', dayNumber: 4, dayName: 'Thursday', date: '2026-05-21', taskDescription: 'Added event listeners for button clicks, form submit events, and input validation.', status: 'Completed' },
        { id: 'd3_5', dayNumber: 5, dayName: 'Friday', date: '2026-05-22', taskDescription: 'Built an interactive to-do list application using JavaScript and localStorage.', status: 'Completed' }
      ]
    },
    {
      id: 'week_4',
      weekNumber: 4,
      startDate: '2026-05-25',
      endDate: '2026-05-29',
      days: [
        { id: 'd4_1', dayNumber: 1, dayName: 'Monday', date: '2026-05-25', taskDescription: 'Reviewed JavaScript ES6 concepts: arrow functions, template literals, and destructuring.', status: 'Completed' },
        { id: 'd4_2', dayNumber: 2, dayName: 'Tuesday', date: '2026-05-26', taskDescription: 'Began learning React: set up project with Vite, explored JSX syntax and folder structure.', status: 'Completed' },
        { id: 'd4_3', dayNumber: 3, dayName: 'Wednesday', date: '2026-05-27', taskDescription: 'Practiced creating basic functional React components and passing data via props.', status: 'Completed' },
        { id: 'd4_4', dayNumber: 4, dayName: 'Thursday', date: '2026-05-28', taskDescription: 'Started learning React useState hook to manage simple dynamic component state (in progress).', status: 'Completed' },
        { id: 'd4_5', dayNumber: 5, dayName: 'Friday', date: '2026-05-29', taskDescription: 'Connected basic state in React to submit this weekly work report to mentor (in progress).', status: 'In Progress' }
      ]
    }
  ],
  workflowStatus: 'Submitted',
  correctionNote: '',
  correctionDate: null,
  mentorSignature: null,
  mentorSignerName: '',
  signedDate: null
};

export const defaultCohortReports = [
  sampleReportData,
  {
    id: 'rep_priya_patel',
    studentName: 'Priya Patel',
    enrollmentNumber: 'EN2024CS0914',
    companyName: 'Nexora Tech Solutions Pvt. Ltd.',
    externalMentorName: 'Dr. Rajesh Deshmukh',
    internalGuideName: 'Prof. Anjali Verma',
    course: 'B.Tech Computer Science & Engineering',
    technology: 'Full Stack Web (Node.js & React)',
    startDate: '2026-05-04',
    endDate: '2026-05-29',
    isOngoing: true,
    ongoingExpectedEnd: 'May 2027',
    reportMonth: 'Month 1 (May 2026)',
    scheduleType: '5_days',
    weeks: [
      {
        id: 'w_p1',
        weekNumber: 1,
        startDate: '2026-05-04',
        endDate: '2026-05-08',
        days: [
          { id: 'dp_1', dayNumber: 1, dayName: 'Monday', date: '2026-05-04', taskDescription: 'Studied REST API architecture and Node.js runtime environment.', status: 'Completed' },
          { id: 'dp_2', dayNumber: 2, dayName: 'Tuesday', date: '2026-05-05', taskDescription: 'Configured Express server routes and middleware for JSON parsing.', status: 'Completed' }
        ]
      }
    ],
    workflowStatus: 'Submitted',
    correctionNote: '',
    correctionDate: null,
    mentorSignature: null,
    mentorSignerName: '',
    signedDate: null
  },
  {
    id: 'rep_rohan_gupta',
    studentName: 'Rohan Gupta',
    enrollmentNumber: 'EN2024CS0840',
    companyName: 'CloudCraft Technologies',
    externalMentorName: 'Dr. Rajesh Deshmukh',
    internalGuideName: 'Prof. S. Mehta',
    course: 'B.Tech Information Technology',
    technology: 'Cloud Infrastructure & DevOps',
    startDate: '2026-05-04',
    endDate: '2026-05-29',
    isOngoing: true,
    ongoingExpectedEnd: 'May 2027',
    reportMonth: 'Month 1 (May 2026)',
    scheduleType: '5_days',
    weeks: [
      {
        id: 'w_r1',
        weekNumber: 1,
        startDate: '2026-05-04',
        endDate: '2026-05-08',
        days: [
          { id: 'dr_1', dayNumber: 1, dayName: 'Monday', date: '2026-05-04', taskDescription: 'Set up Docker containers and Docker Compose for local development.', status: 'Completed' }
        ]
      }
    ],
    workflowStatus: 'Correction Requested',
    correctionNote: 'Please add more details regarding Docker networking configuration in your daily descriptions.',
    correctionDate: new Date(Date.now() - 86400000).toISOString(),
    mentorSignature: null,
    mentorSignerName: '',
    signedDate: null
  },
  {
    id: 'rep_ananya_iyer',
    studentName: 'Ananya Iyer',
    enrollmentNumber: 'EN2024CS0785',
    companyName: 'CyberVanguard Systems',
    externalMentorName: 'Dr. Rajesh Deshmukh',
    internalGuideName: 'Prof. Anjali Verma',
    course: 'B.Tech Computer Science & Engineering',
    technology: 'Python & Data Analytics',
    startDate: '2026-04-06',
    endDate: '2026-05-01',
    isOngoing: true,
    ongoingExpectedEnd: 'May 2027',
    reportMonth: 'Month 1 (April 2026)',
    scheduleType: '5_days',
    weeks: [
      {
        id: 'w_a1',
        weekNumber: 1,
        startDate: '2026-04-06',
        endDate: '2026-04-10',
        days: [
          { id: 'da_1', dayNumber: 1, dayName: 'Monday', date: '2026-04-06', taskDescription: 'Cleaned dataset using Pandas and visualized distributions with Seaborn.', status: 'Completed' }
        ]
      }
    ],
    workflowStatus: 'Signed',
    correctionNote: '',
    correctionDate: null,
    mentorSignature: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    mentorSignerName: 'Dr. Rajesh Deshmukh',
    signedDate: '5/2/2026, 11:30:00 AM'
  }
];

export function loadReport() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.formatMode) {
      parsed.formatMode = localStorage.getItem('mentormark_format_mode_v1') || 'default';
    }
    if (!parsed.customFormatConfig) {
      try {
        const savedCfg = localStorage.getItem('mentormark_custom_format_v1');
        parsed.customFormatConfig = savedCfg ? JSON.parse(savedCfg) : DEFAULT_FORMAT_CONFIG;
      } catch {
        parsed.customFormatConfig = DEFAULT_FORMAT_CONFIG;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveReport(report) {
  const lightReport = stripLargeFileDataForStorage(report);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lightReport));
    if (lightReport?.formatMode) {
      localStorage.setItem('mentormark_format_mode_v1', lightReport.formatMode);
    }
    if (lightReport?.customFormatConfig) {
      localStorage.setItem('mentormark_custom_format_v1', JSON.stringify(lightReport.customFormatConfig));
    }
    return true;
  } catch {
    try {
      // Free space from any legacy bloated keys and retry once
      localStorage.removeItem('mentormark_custom_format_v1');
      const existingCohort = localStorage.getItem(COHORT_REPORTS_KEY);
      if (existingCohort) {
        const cleanedCohort = JSON.parse(existingCohort).map(stripLargeFileDataForStorage);
        localStorage.setItem(COHORT_REPORTS_KEY, JSON.stringify(cleanedCohort));
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lightReport));
      return true;
    } catch {
      return false;
    }
  }
}

export function clearReport() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadCohortReports() {
  try {
    const raw = localStorage.getItem(COHORT_REPORTS_KEY);
    if (!raw) {
      localStorage.setItem(COHORT_REPORTS_KEY, JSON.stringify(defaultCohortReports));
      return defaultCohortReports;
    }
    return JSON.parse(raw);
  } catch {
    return defaultCohortReports;
  }
}

export function saveCohortReports(reports) {
  const lightReports = Array.isArray(reports) ? reports.map(stripLargeFileDataForStorage) : reports;
  try {
    localStorage.setItem(COHORT_REPORTS_KEY, JSON.stringify(lightReports));
    return true;
  } catch {
    try {
      localStorage.removeItem('mentormark_custom_format_v1');
      localStorage.setItem(COHORT_REPORTS_KEY, JSON.stringify(lightReports));
      return true;
    } catch {
      return false;
    }
  }
}

export function syncStudentReportToCohort(studentReport) {
  try {
    const currentList = loadCohortReports();
    const index = currentList.findIndex(r => 
      (studentReport.id && r.id === studentReport.id) ||
      (studentReport.enrollmentNumber && r.enrollmentNumber && studentReport.enrollmentNumber.toLowerCase() === r.enrollmentNumber.toLowerCase()) ||
      (studentReport.studentName && r.studentName && studentReport.studentName.toLowerCase() === r.studentName.toLowerCase())
    );

    let updated;
    if (index >= 0) {
      updated = [...currentList];
      updated[index] = { ...updated[index], ...studentReport };
    } else {
      updated = [studentReport, ...currentList];
    }
    saveCohortReports(updated);
    return updated;
  } catch {
    return null;
  }
}

export function loadAuthUser() {
  try {
    const sessionRaw = sessionStorage.getItem(AUTH_SESSION_KEY);
    if (sessionRaw) return JSON.parse(sessionRaw);

    const localRaw = localStorage.getItem(AUTH_KEY);
    if (!localRaw) return null;
    const user = JSON.parse(localRaw);
    sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
    return user;
  } catch {
    return null;
  }
}

export function saveAuthUser(user) {
  try {
    if (!user) {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      localStorage.removeItem(AUTH_KEY);
    } else {
      sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    }
    return true;
  } catch {
    return false;
  }
}

export function clearAuthUser() {
  try {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    localStorage.removeItem(AUTH_KEY);
    return true;
  } catch {
    return false;
  }
}
