import { useState, useMemo } from 'react';
import StudentLayout from '../components/student/StudentLayout';
import ReportForm from '../components/ReportForm';
import ActivityTimeline from '../components/activity/ActivityTimeline';
import ReportPreview from '../components/ReportPreview';
import NotificationPanel from '../components/notifications/NotificationPanel';
import { useAutoSave } from '../hooks/useAutoSave';
import { initialReportData } from '../utils/storage';
import { 
  FileTextIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  ShieldIcon, 
  SparklesIcon, 
  PrinterIcon,
  ArrowRightIcon,
  AlertTriangleIcon,
  SaveIcon,
  RefreshCwIcon
} from '../components/common/Icons';

export default function StudentDashboard({
  currentUser,
  report,
  onReportChange,
  onSubmitReport,
  onSaveDraft,
  onResetApproval,
  onLogout,
  onGoHome
}) {
  const [activeView, setActiveView] = useState('dashboard');
  const [restoreNotice, setRestoreNotice] = useState('');

  const {
    status: saveStatus,
    lastSaved,
    errorMessage: saveErrorMessage,
    manualSave
  } = useAutoSave(report, 1000);

  const stats = useMemo(() => {
    const weeks = report.weeks || [];
    let totalDays = 0;
    let completedDays = 0;

    weeks.forEach(w => {
      (w.days || []).forEach(d => {
        totalDays++;
        if (d.status === 'Completed' || (d.taskDescription && d.taskDescription.trim().length > 5)) {
          completedDays++;
        }
      });
    });

    const percent = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
    return {
      totalWeeks: weeks.length,
      totalDays,
      completedDays,
      percent
    };
  }, [report.weeks]);

  const handleResetToTemplate = () => {
    if (window.confirm('Are you sure you want to reset this draft to default template? Unsaved changes will be cleared.')) {
      onReportChange({
        ...initialReportData,
        id: `rep_${Date.now()}`,
        studentName: currentUser?.name || 'Aarav Sharma',
        enrollmentNumber: 'EN2024CS0092',
        companyName: 'Nexora Tech Solutions Pvt. Ltd.',
        externalMentorName: 'Dr. Rajesh Deshmukh',
        internalGuideName: 'Prof. Anjali Verma',
        course: 'B.Tech Computer Science & Engineering',
        technology: 'Web Development (HTML, CSS, JavaScript & React)',
        startDate: '2026-05-04',
        endDate: '2026-05-29',
        isOngoing: true,
        ongoingExpectedEnd: 'May 2027',
        reportMonth: 'Month 1 (May 2026)',
        scheduleType: '5_days',
        workflowStatus: 'Draft'
      });
      setRestoreNotice('Reset to fresh template.');
      setTimeout(() => setRestoreNotice(''), 3000);
    }
  };

  return (
    <StudentLayout
      currentUser={currentUser}
      activeView={activeView}
      onViewChange={setActiveView}
      onLogout={onLogout}
      onGoHome={onGoHome}
      reportStatus={report.workflowStatus}
      saveStatus={saveStatus}
      lastSaved={lastSaved}
      saveErrorMessage={saveErrorMessage}
      onManualSave={manualSave}
      onNotificationSelect={() => setActiveView('notifications')}
    >
      {activeView === 'dashboard' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div className="card" style={{
            background: 'linear-gradient(135deg, var(--card-bg) 0%, rgba(204, 169, 127, 0.12) 100%)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            padding: 'var(--space-6)'
          }}>
            <div>
              <span className="badge badge-submitted" style={{ marginBottom: 'var(--space-2)' }}>Academic Work Diary</span>
              <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--gold-light)', margin: '4px 0' }}>
                {report.studentName || currentUser?.name || 'Student Intern'}
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: 0 }}>
                {report.course || 'B.Tech Computer Science'} • {report.companyName || 'Nexora Tech Solutions'}
              </p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--gold)', margin: '4px 0 0 0' }}>
                Target: {report.technology || 'HTML, CSS, JS & React (In Progress)'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => setActiveView('report')}
              >
                <FileTextIcon size={16} />
                <span>Resume Work Diary</span>
                <ArrowRightIcon size={14} />
              </button>
            </div>
          </div>

          {report.workflowStatus === 'Correction Requested' && (
            <div className="alert-banner warning" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <AlertTriangleIcon size={22} className="text-warning" />
                <div>
                  <h4 style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--warning)' }}>Revisions Requested by Mentor</h4>
                  <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                    "{report.correctionNote || 'Please update your daily task descriptions.'}"
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-gold"
                style={{ fontSize: 'var(--text-xs)', padding: '6px 14px' }}
                onClick={() => setActiveView('report')}
              >
                Fix & Resubmit
              </button>
            </div>
          )}

          <div className="mentor-analytics-grid">
            <div className="mentor-stat-card" onClick={() => setActiveView('report')}>
              <div className="stat-icon-wrapper">
                <FileTextIcon size={22} />
              </div>
              <div className="stat-value">{stats.totalWeeks}</div>
              <div className="stat-label">Recorded Weeks</div>
            </div>

            <div className="mentor-stat-card" onClick={() => setActiveView('report')}>
              <div className="stat-icon-wrapper">
                <ClockIcon size={22} />
              </div>
              <div className="stat-value">{stats.completedDays} / {stats.totalDays}</div>
              <div className="stat-label">Days Documented</div>
            </div>

            <div className="mentor-stat-card" onClick={() => setActiveView('report')}>
              <div className="stat-icon-wrapper">
                <SparklesIcon size={22} />
              </div>
              <div className="stat-value">{stats.percent}%</div>
              <div className="stat-label">Diary Completion</div>
            </div>

            <div className="mentor-stat-card" onClick={() => setActiveView(report.workflowStatus === 'Signed' ? 'preview' : 'timeline')}>
              <div className="stat-icon-wrapper">
                {report.workflowStatus === 'Signed' ? <ShieldIcon size={22} /> : <CheckCircleIcon size={22} />}
              </div>
              <div className="stat-value" style={{ fontSize: 'var(--text-lg)' }}>{report.workflowStatus}</div>
              <div className="stat-label">Verification State</div>
            </div>
          </div>

          <div className="charts-row">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Quick Actions</h4>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)' }}>
                <button
                  type="button"
                  className="card"
                  style={{
                    padding: 'var(--space-4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    cursor: 'pointer',
                    background: 'var(--card-secondary)',
                    border: '1px solid var(--border-color)',
                    textAlign: 'left'
                  }}
                  onClick={() => setActiveView('report')}
                >
                  <div className="stat-icon-wrapper" style={{ width: '36px', height: '36px' }}>
                    <FileTextIcon size={18} />
                  </div>
                  <div>
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', display: 'block' }}>Open Work Diary</strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Edit day-by-day logs</span>
                  </div>
                </button>

                <button
                  type="button"
                  className="card"
                  style={{
                    padding: 'var(--space-4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    cursor: 'pointer',
                    background: 'var(--card-secondary)',
                    border: '1px solid var(--border-color)',
                    textAlign: 'left'
                  }}
                  onClick={() => setActiveView('drafts')}
                >
                  <div className="stat-icon-wrapper" style={{ width: '36px', height: '36px' }}>
                    <SaveIcon size={18} />
                  </div>
                  <div>
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', display: 'block' }}>Drafts & Auto-Save</strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Inspect & backup draft</span>
                  </div>
                </button>

                <button
                  type="button"
                  className="card"
                  style={{
                    padding: 'var(--space-4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    cursor: 'pointer',
                    background: 'var(--card-secondary)',
                    border: '1px solid var(--border-color)',
                    textAlign: 'left'
                  }}
                  onClick={() => setActiveView('preview')}
                >
                  <div className="stat-icon-wrapper" style={{ width: '36px', height: '36px' }}>
                    <PrinterIcon size={18} />
                  </div>
                  <div>
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', display: 'block' }}>Print College Report</strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Formal A4 printable sheet</span>
                  </div>
                </button>

                <button
                  type="button"
                  className="card"
                  style={{
                    padding: 'var(--space-4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-3)',
                    cursor: 'pointer',
                    background: 'var(--card-secondary)',
                    border: '1px solid var(--border-color)',
                    textAlign: 'left'
                  }}
                  onClick={() => setActiveView('timeline')}
                >
                  <div className="stat-icon-wrapper" style={{ width: '36px', height: '36px' }}>
                    <ClockIcon size={18} />
                  </div>
                  <div>
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', display: 'block' }}>Activity Timeline</strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Review verification history</span>
                  </div>
                </button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Internship Schedule Info</h4>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', fontSize: 'var(--text-xs)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Schedule Policy:</span>
                  <strong style={{ color: 'var(--gold-light)' }}>
                    {report.scheduleType === '6_days' ? '6 Days (Mon - Sat)' : (report.scheduleType === '7_days' ? '7 Days' : '5 Days (Mon - Fri)')}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Start Date:</span>
                  <span>{report.startDate || 'Not set'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>End / Status:</span>
                  <span style={{ color: 'var(--gold-light)' }}>
                    {report.isOngoing ? `Ongoing (Through ${report.ongoingExpectedEnd || 'May 2027'})` : (report.endDate || 'Completed')}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Assigned Mentor:</span>
                  <span>{report.externalMentorName || 'Dr. Rajesh Deshmukh'}</span>
                </div>
              </div>
            </div>
          </div>

          <ActivityTimeline title="Recent Activity & Audit Trail" />
        </div>
      )}

      {activeView === 'drafts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div className="card" style={{
            background: 'linear-gradient(135deg, var(--card-bg) 0%, rgba(204, 169, 127, 0.1) 100%)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            padding: 'var(--space-6)'
          }}>
            <div>
              <span className="badge badge-submitted" style={{ marginBottom: 'var(--space-2)' }}>Local Storage Engine</span>
              <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--gold-light)', margin: '4px 0' }}>
                Saved Drafts & Auto-Save History
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: 0 }}>
                Your internship report drafts are automatically saved to your browser local storage every second.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => {
                  manualSave();
                  setRestoreNotice('Draft forcefully saved now!');
                  setTimeout(() => setRestoreNotice(''), 3000);
                }}
              >
                <SaveIcon size={16} />
                <span>Save Now</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveView('report')}
              >
                <FileTextIcon size={16} />
                <span>Edit in Form</span>
              </button>
            </div>
          </div>

          {restoreNotice && (
            <div className="alert-banner" style={{ background: 'var(--card-secondary)', border: '1px solid var(--gold)', color: 'var(--gold-light)', padding: '12px 18px', borderRadius: 'var(--radius-md)' }}>
              {restoreNotice}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div className="stat-icon-wrapper" style={{ width: '42px', height: '42px' }}>
                  <ClockIcon size={20} />
                </div>
                <div>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Auto-Save State</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Browser LocalStorage</span>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-3)', fontSize: 'var(--text-xs)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                  <span className={`badge badge-${report.workflowStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                    {saveStatus === 'saving' ? 'Saving...' : 'Auto-Saved'} ({report.workflowStatus})
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Last Saved:</span>
                  <strong style={{ color: 'var(--gold)' }}>
                    {lastSaved ? new Date(lastSaved).toLocaleString() : 'Just now'}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Storage Key:</span>
                  <code style={{ fontSize: '11px', color: 'var(--gold-light)' }}>mentormark_report_v1</code>
                </div>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div className="stat-icon-wrapper" style={{ width: '42px', height: '42px' }}>
                  <SparklesIcon size={20} />
                </div>
                <div>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Draft Progress</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Entries Documented</span>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-3)', fontSize: 'var(--text-xs)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Recorded Weeks:</span>
                  <strong>{stats.totalWeeks} Weeks</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Days Filled:</span>
                  <strong>{stats.completedDays} of {stats.totalDays} Days ({stats.percent}%)</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Schedule Type:</span>
                  <span>{report.scheduleType === '5_days' ? '5 Days (Mon-Fri)' : report.scheduleType}</span>
                </div>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div className="stat-icon-wrapper" style={{ width: '42px', height: '42px' }}>
                  <SaveIcon size={20} />
                </div>
                <div>
                  <h4 style={{ margin: 0, color: 'var(--text-primary)' }}>Draft Controls</h4>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Reset / Clear Draft</span>
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ fontSize: '12px', padding: '8px 12px', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                  onClick={handleResetToTemplate}
                >
                  <RefreshCwIcon size={14} />
                  <span>Reset to Blank Template</span>
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Active Draft Payload Details</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', fontSize: 'var(--text-xs)' }}>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Student Name:</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: 600, color: 'var(--gold-light)' }}>
                  {report.studentName || 'Not filled'}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Enrollment / Roll No:</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: 600 }}>
                  {report.enrollmentNumber || 'Not filled'}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Host Organization:</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: 600 }}>
                  {report.companyName || 'Not filled'}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>External Mentor:</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: 600 }}>
                  {report.externalMentorName || 'Dr. Rajesh Deshmukh'}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Internal Faculty Guide:</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: 600 }}>
                  {report.internalGuideName || 'Prof. Anjali Verma'}
                </p>
              </div>
              <div>
                <span style={{ color: 'var(--text-secondary)' }}>Internship Duration:</span>
                <p style={{ margin: '4px 0 0 0', fontWeight: 600, color: 'var(--gold-light)' }}>
                  {report.startDate || 'Start Date'} → {report.isOngoing ? `Ongoing (Through ${report.ongoingExpectedEnd || 'May 2027'})` : (report.endDate || 'End Date')}
                </p>
              </div>
            </div>

            <div style={{ marginTop: 'var(--space-5)', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-4)' }}>
              <h4 style={{ fontSize: 'var(--text-sm)', color: 'var(--gold)', marginBottom: 'var(--space-3)' }}>
                Week-by-Week Progress Overview in Saved Draft
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(report.weeks || []).map(week => {
                  const filledCount = (week.days || []).filter(d => (d.taskDescription && d.taskDescription.trim().length > 0)).length;
                  const totalDays = (week.days || []).length;
                  return (
                    <div 
                      key={week.id} 
                      style={{ 
                        background: 'var(--card-secondary)', 
                        padding: '10px 14px', 
                        borderRadius: 'var(--radius-sm)', 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        fontSize: 'var(--text-xs)'
                      }}
                    >
                      <div>
                        <strong>Week {week.weekNumber}</strong>
                        <span style={{ color: 'var(--text-secondary)', marginLeft: '10px' }}>
                          ({week.startDate || 'N/A'} to {week.endDate || 'N/A'})
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span>{filledCount} / {totalDays} days documented</span>
                        <span className={`badge ${filledCount === totalDays ? 'badge-signed' : 'badge-submitted'}`}>
                          {filledCount === totalDays ? 'Fully Logged' : (filledCount > 0 ? 'Partially Logged' : 'Empty')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeView === 'report' && (
        <ReportForm
          report={report}
          onChange={onReportChange}
          onSaveDraft={onSaveDraft}
          onSubmitReport={() => {
            onSubmitReport();
            setActiveView('dashboard');
          }}
          isLocked={report.workflowStatus !== 'Draft' && report.workflowStatus !== 'Correction Requested'}
          onResetApproval={onResetApproval}
          onNavigateToPreview={() => setActiveView('preview')}
        />
      )}

      {activeView === 'timeline' && (
        <ActivityTimeline title="Student Report Activity Timeline" />
      )}

      {activeView === 'notifications' && (
        <div className="card" style={{ maxWidth: '680px', margin: '0 auto', padding: 0 }}>
          <NotificationPanel role="student" isInline={true} />
        </div>
      )}

      {activeView === 'preview' && (
        <ReportPreview
          report={report}
          onNavigateToForm={() => setActiveView('report')}
          onSubmitReport={() => {
            onSubmitReport();
            setActiveView('dashboard');
          }}
        />
      )}
    </StudentLayout>
  );
}
