import { useState, useEffect, useCallback } from 'react';
import { NotificationProvider } from './context/NotificationContext';
import { useNotifications } from './context/useNotifications';
import Home from './pages/Home';
import StudentLogin from './pages/StudentLogin';
import MentorLogin from './pages/MentorLogin';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import {
  STORAGE_KEY,
  COHORT_REPORTS_KEY,
  loadReport,
  saveReport,
  loadAuthUser,
  saveAuthUser,
  clearAuthUser,
  loadCohortReports,
  syncStudentReportToCohort,
  initialReportData,
  sampleReportData
} from './utils/storage';
import { logActivity, ACTION_TYPES } from './utils/activityLogger';

function AppContent() {
  const { addNotification } = useNotifications();

  const [currentUser, setCurrentUser] = useState(() => loadAuthUser());
  const [currentRoute, setCurrentRoute] = useState(() => {
    const user = loadAuthUser();
    if (!user) return 'home';
    return user.role === 'mentor' ? 'mentor-dashboard' : 'student-dashboard';
  });

  const [report, setReport] = useState(() => {
    const saved = loadReport();
    return saved || sampleReportData;
  });

  const [cohortReports, setCohortReports] = useState(() => loadCohortReports());
  const [selectedReport, setSelectedReport] = useState(() => {
    const list = loadCohortReports();
    return list[0] || sampleReportData;
  });

  const handleReportChange = useCallback((newReport) => {
    setReport(newReport);
    const updated = syncStudentReportToCohort(newReport);
    if (updated) setCohortReports(updated);

    // Keep logged-in student's profile & student DB synced with form edits (course, name, enrollment)
    if (currentUser?.role === 'student') {
      const nextName = newReport.studentName || currentUser.name;
      const nextEnrollment = newReport.enrollmentNumber || currentUser.enrollment;
      const nextCourse = newReport.course ?? currentUser.course;
      if (
        nextName !== currentUser.name ||
        nextEnrollment !== currentUser.enrollment ||
        nextCourse !== currentUser.course
      ) {
        const updatedUser = {
          ...currentUser,
          name: nextName,
          enrollment: nextEnrollment,
          course: nextCourse
        };
        setCurrentUser(updatedUser);
        saveAuthUser(updatedUser);
        try {
          const rawDb = localStorage.getItem('mentormark_students_db');
          if (rawDb) {
            const db = JSON.parse(rawDb);
            const idx = db.findIndex(
              s =>
                (currentUser.enrollment && s.enrollment?.toLowerCase() === currentUser.enrollment.toLowerCase()) ||
                (currentUser.name && s.name?.toLowerCase() === currentUser.name.toLowerCase())
            );
            if (idx >= 0) {
              db[idx] = { ...db[idx], name: nextName, enrollment: nextEnrollment, course: nextCourse };
              localStorage.setItem('mentormark_students_db', JSON.stringify(db));
            }
          }
        } catch {
          void 0;
        }
      }
    }
  }, [currentUser]);

  useEffect(() => {
    saveReport(report);
  }, [report]);

  useEffect(() => {
    saveAuthUser(currentUser);
  }, [currentUser]);

  // Real-time cross-tab synchronization (Student <-> Mentor tabs)
  useEffect(() => {
    const handleStorageSync = (e) => {
      if (e.key === COHORT_REPORTS_KEY) {
        const freshCohort = loadCohortReports();
        setCohortReports(freshCohort);
        setSelectedReport(prev => {
          if (!prev?.id) return freshCohort[0] || prev;
          return freshCohort.find(r => r.id === prev.id) || prev;
        });
        setReport(prev => {
          if (!prev?.id) return prev;
          const matched = freshCohort.find(r => r.id === prev.id);
          return matched ? { ...prev, ...matched } : prev;
        });
      } else if (e.key === STORAGE_KEY && currentUser?.role === 'student') {
        const freshReport = loadReport();
        if (freshReport) setReport(freshReport);
      }
    };
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, [currentUser?.role]);

  const handleLoginSuccess = useCallback((user) => {
    setCurrentUser(user);
    if (user.role === 'mentor') {
      const freshCohort = loadCohortReports();
      setCohortReports(freshCohort);
      if (freshCohort.length > 0) {
        const mentorName = (user.name || '').trim().toLowerCase();
        const assigned = freshCohort.filter(r => (r.externalMentorName || '').trim().toLowerCase() === mentorName);
        const pool = assigned.length > 0 ? assigned : freshCohort;
        const pending = pool.find(r => r.workflowStatus === 'Submitted') || pool[0];
        setSelectedReport(pending);
      }
      setCurrentRoute('mentor-dashboard');
      addNotification({
        title: 'Mentor Session Started',
        message: `Welcome, ${user.name}. You are in the industry evaluation portal.`,
        type: 'info',
        recipientRole: 'mentor'
      });
    } else {
      const studentId = `rep_${(user.name || 'student').toLowerCase().replace(/\s+/g, '_')}_${(user.enrollment || '001').toLowerCase()}`;
      setReport(prev => {
        const cohort = loadCohortReports();
        const existing = cohort.find(r => 
          (r.id === studentId) ||
          (user.enrollment && r.enrollmentNumber && r.enrollmentNumber.toLowerCase() === user.enrollment.toLowerCase()) ||
          (user.name && r.studentName && r.studentName.toLowerCase() === user.name.toLowerCase())
        );

        const studentReport = existing ? {
          ...existing,
          studentName: existing.studentName || user.name || '',
          enrollmentNumber: existing.enrollmentNumber || user.enrollment || '',
          course: existing.course || user.course || ''
        } : {
          ...initialReportData,
          id: prev?.id && prev.studentName === user.name ? prev.id : studentId,
          studentName: user.name || '',
          enrollmentNumber: user.enrollment || '',
          course: user.course || ''
        };

        saveReport(studentReport);
        const updatedCohort = syncStudentReportToCohort(studentReport);
        if (updatedCohort) setCohortReports(updatedCohort);
        return studentReport;
      });
      setCurrentRoute('student-dashboard');
      addNotification({
        title: 'Student Session Started',
        message: `Welcome, ${user.name}. Your work diary draft is loaded.`,
        type: 'info',
        recipientRole: 'student'
      });
    }
  }, [addNotification]);

  const handleLogout = useCallback(() => {
    clearAuthUser();
    setCurrentUser(null);
    setCurrentRoute('home');
  }, []);

  const handleStudentSubmit = useCallback(() => {
    const updated = {
      ...report,
      workflowStatus: 'Submitted',
      submittedDate: new Date().toISOString()
    };
    setReport(updated);
    setSelectedReport(updated);
    saveReport(updated);
    const cohort = syncStudentReportToCohort(updated);
    if (cohort) setCohortReports(cohort);

    logActivity({
      reportId: updated.id || 'rep_aarav_sharma',
      action: ACTION_TYPES.REPORT_SUBMITTED,
      description: `Report submitted for mentor verification (${updated.reportMonth || 'Monthly Log'}).`,
      performedBy: updated.studentName || 'Aarav Sharma',
      role: 'student'
    });

    addNotification({
      title: 'Report Submitted',
      message: `${updated.studentName || 'Student'} submitted ${updated.reportMonth || 'Month 1'} report for review.`,
      type: 'warning',
      recipientRole: 'mentor',
      reportId: updated.id
    });
  }, [report, addNotification]);

  const handleMentorRequestCorrection = useCallback((note) => {
    const updated = {
      ...selectedReport,
      workflowStatus: 'Correction Requested',
      correctionNote: note,
      correctionDate: new Date().toISOString()
    };

    setSelectedReport(updated);
    setReport(updated);
    saveReport(updated);
    const cohort = syncStudentReportToCohort(updated);
    if (cohort) setCohortReports(cohort);

    logActivity({
      reportId: updated.id,
      action: ACTION_TYPES.CORRECTION_REQUESTED,
      description: 'Mentor requested revisions on daily descriptions.',
      performedBy: currentUser?.name || 'Dr. Rajesh Deshmukh',
      role: 'mentor',
      correctionNote: note
    });

    addNotification({
      title: 'Correction Requested',
      message: `Your mentor requested revisions: "${note}"`,
      type: 'warning',
      recipientRole: 'student',
      reportId: updated.id
    });
  }, [selectedReport, currentUser?.name, addNotification]);

  const handleMentorApprove = useCallback(() => {
    const updated = {
      ...selectedReport,
      workflowStatus: 'Approved',
      approvedDate: new Date().toISOString()
    };

    setSelectedReport(updated);
    setReport(updated);
    saveReport(updated);
    const cohort = syncStudentReportToCohort(updated);
    if (cohort) setCohortReports(cohort);

    logActivity({
      reportId: updated.id,
      action: ACTION_TYPES.REPORT_APPROVED,
      description: 'Report approved by mentor. Ready for signature.',
      performedBy: currentUser?.name || 'Dr. Rajesh Deshmukh',
      role: 'mentor'
    });

    addNotification({
      title: 'Report Approved!',
      message: 'Your monthly internship report has been officially approved.',
      type: 'success',
      recipientRole: 'student',
      reportId: updated.id
    });
  }, [selectedReport, currentUser?.name, addNotification]);

  const handleMentorSaveSignature = useCallback((signatureDataUrl) => {
    const updated = {
      ...selectedReport,
      workflowStatus: 'Signed',
      mentorSignature: signatureDataUrl,
      mentorSignerName: currentUser?.name || selectedReport.externalMentorName || 'Dr. Rajesh Deshmukh',
      signedDate: new Date().toLocaleString()
    };

    setSelectedReport(updated);
    setReport(updated);
    saveReport(updated);
    const cohort = syncStudentReportToCohort(updated);
    if (cohort) setCohortReports(cohort);

    logActivity({
      reportId: updated.id,
      action: ACTION_TYPES.DIGITAL_SIGNATURE_COMPLETED,
      description: 'Digital signature applied and verified. Report locked.',
      performedBy: currentUser?.name || 'Dr. Rajesh Deshmukh',
      role: 'mentor'
    });

    addNotification({
      title: 'Report Digitally Signed',
      message: 'Your mentor applied their digital signature. Ready to print!',
      type: 'success',
      recipientRole: 'student',
      reportId: updated.id
    });
  }, [selectedReport, currentUser?.name, addNotification]);

  const handleMentorClearSignature = useCallback(() => {
    const updated = {
      ...selectedReport,
      workflowStatus: 'Approved',
      mentorSignature: null,
      signedDate: null
    };

    setSelectedReport(updated);
    if (report.id === updated.id || !report.id) {
      setReport(updated);
    }
    const cohort = syncStudentReportToCohort(updated);
    if (cohort) setCohortReports(cohort);
  }, [selectedReport, report.id]);

  const handleResetApproval = useCallback(() => {
    const updated = {
      ...report,
      workflowStatus: 'Draft',
      mentorSignature: null,
      signedDate: null
    };
    setReport(updated);
    setSelectedReport(updated);
  }, [report]);

  return (
    <div className="mentormark-root">
      {currentRoute === 'home' && (
        <Home
          currentUser={currentUser}
          onGoToStudentLogin={() => setCurrentRoute('student-login')}
          onGoToMentorLogin={() => setCurrentRoute('mentor-login')}
          onLogout={handleLogout}
          onGoToDashboard={() => {
            if (currentUser?.role === 'mentor') {
              setCurrentRoute('mentor-dashboard');
            } else {
              setCurrentRoute('student-dashboard');
            }
          }}
        />
      )}

      {currentRoute === 'student-login' && (
        <StudentLogin
          onLoginSuccess={handleLoginSuccess}
          onCancel={() => setCurrentRoute('home')}
          onSwitchToMentor={() => setCurrentRoute('mentor-login')}
        />
      )}

      {currentRoute === 'mentor-login' && (
        <MentorLogin
          onLoginSuccess={handleLoginSuccess}
          onCancel={() => setCurrentRoute('home')}
          onSwitchToStudent={() => setCurrentRoute('student-login')}
        />
      )}

      {currentRoute === 'student-dashboard' && (
        <StudentDashboard
          currentUser={currentUser}
          report={report}
          onReportChange={handleReportChange}
          onSubmitReport={handleStudentSubmit}
          onSaveDraft={() => saveReport(report)}
          onResetApproval={handleResetApproval}
          onLogout={handleLogout}
          onGoHome={() => setCurrentRoute('home')}
        />
      )}

      {currentRoute === 'mentor-dashboard' && (
        <MentorDashboard
          currentUser={currentUser}
          reports={cohortReports}
          selectedReport={selectedReport}
          onSelectReport={setSelectedReport}
          onRequestCorrection={handleMentorRequestCorrection}
          onApproveReport={handleMentorApprove}
          onSaveSignature={handleMentorSaveSignature}
          onClearSignature={handleMentorClearSignature}
          onLogout={handleLogout}
          onGoHome={() => setCurrentRoute('home')}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}
