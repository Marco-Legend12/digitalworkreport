import { useState, useMemo } from 'react';
import MentorLayout from '../components/mentor/MentorLayout';
import MentorReview from '../components/MentorReview';
import AnalyticsDashboard from '../components/mentor/analytics/AnalyticsDashboard';
import ReportFilters from '../components/mentor/analytics/ReportFilters';
import ActivityTimeline from '../components/activity/ActivityTimeline';
import NotificationPanel from '../components/notifications/NotificationPanel';
import { 
  FileTextIcon, 
  ClockIcon, 
  EyeIcon, 
  SearchIcon 
} from '../components/common/Icons';

export default function MentorDashboard({
  currentUser,
  reports = [],
  selectedReport,
  onSelectReport,
  onRequestCorrection,
  onApproveReport,
  onSaveSignature,
  onClearSignature,
  onLogout,
  onGoHome
}) {
  const [activeView, setActiveView] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showAllCohort, setShowAllCohort] = useState(false);

  // Filter reports assigned to this particular mentor by default
  const mentorReports = useMemo(() => {
    if (showAllCohort || !currentUser?.name) return reports;
    const mentorName = currentUser.name.trim().toLowerCase();
    return reports.filter(r => (r.externalMentorName || '').trim().toLowerCase() === mentorName);
  }, [reports, currentUser, showAllCohort]);

  const pendingCount = useMemo(() => {
    return mentorReports.filter(r => r.workflowStatus === 'Submitted').length;
  }, [mentorReports]);

  const correctionsCount = useMemo(() => {
    return mentorReports.filter(r => r.workflowStatus === 'Correction Requested').length;
  }, [mentorReports]);

  const statusCounts = useMemo(() => {
    return {
      all: mentorReports.length,
      Submitted: pendingCount,
      'Correction Requested': correctionsCount,
      Approved: mentorReports.filter(r => r.workflowStatus === 'Approved').length,
      Signed: mentorReports.filter(r => r.workflowStatus === 'Signed').length
    };
  }, [mentorReports, pendingCount, correctionsCount]);

  const filteredReports = useMemo(() => {
    let list = [...mentorReports];

    if (activeView === 'pending') {
      list = list.filter(r => r.workflowStatus === 'Submitted');
    } else if (activeView === 'corrections') {
      list = list.filter(r => r.workflowStatus === 'Correction Requested');
    } else if (activeView === 'approved') {
      list = list.filter(r => r.workflowStatus === 'Approved' || r.workflowStatus === 'Signed');
    } else if (statusFilter !== 'all') {
      list = list.filter(r => r.workflowStatus === statusFilter);
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(r => 
        (r.studentName && r.studentName.toLowerCase().includes(q)) ||
        (r.enrollmentNumber && r.enrollmentNumber.toLowerCase().includes(q)) ||
        (r.companyName && r.companyName.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => {
      if (sortBy === 'name') {
        return (a.studentName || '').localeCompare(b.studentName || '');
      }
      if (sortBy === 'oldest') {
        return new Date(a.startDate || 0) - new Date(b.startDate || 0);
      }
      return new Date(b.startDate || 0) - new Date(a.startDate || 0);
    });

    return list;
  }, [mentorReports, activeView, statusFilter, searchTerm, sortBy]);

  const handleOpenReview = (rep) => {
    onSelectReport(rep);
    setActiveView('review');
  };

  const handleStatCardFilter = (filterKey) => {
    setStatusFilter(filterKey);
    setActiveView('reports');
  };

  return (
    <MentorLayout
      currentUser={currentUser}
      activeView={activeView}
      onViewChange={setActiveView}
      onLogout={onLogout}
      onGoHome={onGoHome}
      pendingCount={pendingCount}
      correctionsCount={correctionsCount}
      onNotificationSelect={() => setActiveView('notifications')}
    >
      {activeView === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div className="card" style={{
            background: 'linear-gradient(135deg, var(--card-bg) 0%, rgba(226, 178, 118, 0.12) 100%)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            padding: 'var(--space-6)'
          }}>
            <div>
              <span className="badge badge-submitted" style={{ marginBottom: 'var(--space-2)' }}>Academic Mentorship Workspace</span>
              <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--gold)', margin: '4px 0' }}>
                {currentUser?.name || 'Dr. Rajesh Deshmukh'}
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', margin: 0 }}>
                Industry Mentor • Nexora Tech Solutions Pvt. Ltd.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className={`btn ${showAllCohort ? 'btn-gold' : 'btn-outline'}`}
                style={{ fontSize: 'var(--text-xs)' }}
                onClick={() => setShowAllCohort(prev => !prev)}
                title="Toggle between students assigned specifically to you and all cohort reports"
              >
                <span>{showAllCohort ? 'Showing All Students' : `Assigned to Me (${mentorReports.length})`}</span>
              </button>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => {
                  setStatusFilter('Submitted');
                  setActiveView('reports');
                }}
              >
                <ClockIcon size={16} />
                <span>Review Pending Submissions ({pendingCount})</span>
              </button>
            </div>
          </div>

          <AnalyticsDashboard
            reports={mentorReports}
            activeFilter={statusFilter}
            onSelectFilter={handleStatCardFilter}
          />

          <div className="card">
            <div className="card-header">
              <div className="header-left">
                <FileTextIcon size={20} className="header-icon" />
                <h3 className="card-title">Recent Submissions for Audit</h3>
              </div>
              <button
                type="button"
                className="btn btn-outline"
                style={{ fontSize: 'var(--text-xs)', padding: '6px 12px' }}
                onClick={() => setActiveView('reports')}
              >
                View All Reports ({mentorReports.length})
              </button>
            </div>

            <div className="reports-table-card" style={{ border: 'none' }}>
              <table className="mentor-reports-table">
                <thead>
                  <tr>
                    <th>Student Intern</th>
                    <th>Enrollment No.</th>
                    <th>Period / Month</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {mentorReports.slice(0, 5).map((rep, idx) => (
                    <tr key={rep.id || idx}>
                      <td>
                        <div className="student-meta-cell">
                          <div className="student-avatar">
                            {(rep.studentName || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{rep.studentName || 'Anonymous Student'}</strong>
                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{rep.course}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold)' }}>
                        {rep.enrollmentNumber || '—'}
                      </td>
                      <td>{rep.reportMonth || 'Month 1'}</td>
                      <td>
                        <span className={`badge badge-${(rep.workflowStatus || 'draft').toLowerCase().replace(/\s+/g, '-')}`}>
                          {rep.workflowStatus}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ fontSize: '11px', padding: '4px 10px' }}
                          onClick={() => handleOpenReview(rep)}
                        >
                          <EyeIcon size={13} />
                          <span>Audit & Sign</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {(activeView === 'reports' || activeView === 'pending' || activeView === 'corrections' || activeView === 'approved') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div className="mentor-header-actions">
            <div>
              <h2 style={{ fontSize: 'var(--text-xl)', color: 'var(--gold-light)', margin: 0 }}>
                {activeView === 'pending' ? 'Pending Student Submissions' : 
                 activeView === 'corrections' ? 'Reports in Student Revision' :
                 activeView === 'approved' ? 'Approved & Signed Work Diaries' : 
                 'All Internship Reports'}
              </h2>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                Filter by review status, search candidate details, or open a submission for evaluation.
              </p>
            </div>
          </div>

          <ReportFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={activeView === 'reports' ? statusFilter : activeView}
            onStatusFilterChange={(f) => {
              setStatusFilter(f);
              if (activeView !== 'reports') setActiveView('reports');
            }}
            sortBy={sortBy}
            onSortChange={setSortBy}
            statusCounts={statusCounts}
          />

          <div className="reports-table-card">
            {filteredReports.length === 0 ? (
              <div className="empty-state">
                <SearchIcon size={36} />
                <p>No reports found matching your criteria.</p>
              </div>
            ) : (
              <table className="mentor-reports-table">
                <thead>
                  <tr>
                    <th>Student Intern</th>
                    <th>Enrollment No.</th>
                    <th>Company & Guide</th>
                    <th>Duration & Schedule</th>
                    <th>Workflow Status</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((rep, idx) => (
                    <tr key={rep.id || idx}>
                      <td>
                        <div className="student-meta-cell">
                          <div className="student-avatar">
                            {(rep.studentName || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{rep.studentName || 'Aarav Sharma'}</strong>
                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{rep.course}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold)' }}>
                        {rep.enrollmentNumber || 'EN2024CS0892'}
                      </td>
                      <td>
                        <strong>{rep.companyName || 'Nexora Tech'}</strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Guide: {rep.internalGuideName}</div>
                      </td>
                      <td>
                        <div>{rep.reportMonth || 'Month 1'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--emerald-light)' }}>
                          {rep.scheduleType === '6_days' ? '6 Days/Wk' : '5 Days/Wk'} • {rep.isOngoing ? 'Ongoing (May 2027)' : 'Completed'}
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${(rep.workflowStatus || 'draft').toLowerCase().replace(/\s+/g, '-')}`}>
                          {rep.workflowStatus}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-gold"
                          style={{ fontSize: '11px', padding: '6px 12px' }}
                          onClick={() => handleOpenReview(rep)}
                        >
                          <EyeIcon size={14} />
                          <span>Review</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeView === 'review' && (
        <MentorReview
          report={selectedReport}
          onRequestCorrection={onRequestCorrection}
          onApproveReport={onApproveReport}
          onSaveSignature={onSaveSignature}
          onClearSignature={onClearSignature}
          onNavigateToForm={() => setActiveView('reports')}
        />
      )}

      {activeView === 'analytics' && (
        <AnalyticsDashboard
          reports={mentorReports}
          activeFilter={statusFilter}
          onSelectFilter={handleStatCardFilter}
        />
      )}

      {activeView === 'activity' && (
        <ActivityTimeline title="System-Wide Internship Report Activity Audit" />
      )}

      {activeView === 'notifications' && (
        <div className="card" style={{ maxWidth: '680px', margin: '0 auto', padding: 0 }}>
          <NotificationPanel role="mentor" isInline={true} />
        </div>
      )}

      {activeView === 'profile' && (
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="card-header">
            <h3 className="card-title">Mentor Profile & Academic Credentials</h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4) 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--gold)',
              color: 'var(--bg-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              fontWeight: 700
            }}>
              RD
            </div>
            <div>
              <h3 style={{ margin: 0, color: 'var(--gold-light)' }}>{currentUser?.name || 'Dr. Rajesh Deshmukh'}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>Designated Industry Mentor</p>
              <span className="badge badge-submitted" style={{ marginTop: '4px' }}>Authorized Evaluator</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Organization:</span>
              <strong>Nexora Tech Solutions Pvt. Ltd.</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Role:</span>
              <span>Principal Software Architect</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Academic Cohort:</span>
              <span>2026–2027 Engineering Internship Batch</span>
            </div>
          </div>
          <div style={{ marginTop: 'var(--space-4)', borderTop: '1px solid var(--border-color)', paddingTop: 'var(--space-4)' }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}
              onClick={onLogout}
            >
              Sign Out from Mentor Portal
            </button>
          </div>
        </div>
      )}
    </MentorLayout>
  );
}
