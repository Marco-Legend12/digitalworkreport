const ACTIVITIES_KEY = 'mentormark_activities_v1';

export const ACTION_TYPES = {
  REPORT_CREATED: 'REPORT_CREATED',
  REPORT_EDITED: 'REPORT_EDITED',
  REPORT_SUBMITTED: 'REPORT_SUBMITTED',
  CORRECTION_REQUESTED: 'CORRECTION_REQUESTED',
  REPORT_RESUBMITTED: 'REPORT_RESUBMITTED',
  REPORT_APPROVED: 'REPORT_APPROVED',
  DIGITAL_SIGNATURE_COMPLETED: 'DIGITAL_SIGNATURE_COMPLETED'
};

const initialActivities = [
  {
    id: 'act_init_1',
    reportId: 'rep_default',
    action: ACTION_TYPES.REPORT_CREATED,
    description: 'Initial monthly internship report draft initialized.',
    performedBy: 'Aarav Sharma',
    role: 'student',
    timestamp: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'act_init_2',
    reportId: 'rep_default',
    action: ACTION_TYPES.REPORT_EDITED,
    description: 'Updated Week 1 to Week 4 tasks and learning milestones.',
    performedBy: 'Aarav Sharma',
    role: 'student',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString()
  }
];

export function getActivities(reportId = null) {
  try {
    const raw = localStorage.getItem(ACTIVITIES_KEY);
    let list = raw ? JSON.parse(raw) : initialActivities;
    if (!raw) {
      localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(initialActivities));
    }
    if (reportId) {
      list = list.filter(item => !item.reportId || item.reportId === reportId);
    }
    return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  } catch {
    return initialActivities;
  }
}

export function logActivity({ reportId = 'rep_default', action, description, performedBy, role = 'student', correctionNote = null }) {
  try {
    const current = getActivities();
    const newEntry = {
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      reportId,
      action,
      description,
      performedBy: performedBy || (role === 'mentor' ? 'Dr. Rajesh Deshmukh' : 'Aarav Sharma'),
      role,
      timestamp: new Date().toISOString(),
      ...(correctionNote ? { correctionNote } : {})
    };
    const updated = [newEntry, ...current];
    localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(updated));
    return newEntry;
  } catch {
    return null;
  }
}

export function clearActivities() {
  try {
    localStorage.removeItem(ACTIVITIES_KEY);
    return true;
  } catch {
    return false;
  }
}
