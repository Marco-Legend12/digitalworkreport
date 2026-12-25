import NotificationBell from '../notifications/NotificationBell';
import SaveStatus from '../common/SaveStatus';

export default function StudentHeader({
  currentUser,
  reportStatus = 'Draft',
  saveStatus = 'idle',
  lastSaved = null,
  saveErrorMessage = null,
  onManualSave,
  onNotificationSelect,
  onOpenDrafts
}) {
  return (
    <header className="dashboard-header no-print">
      <div className="header-left">
        <div>
          <h2 className="header-greeting">Welcome Back, {currentUser?.name || 'Student'}! 👋</h2>
          <p className="header-sub">Keep learning, keep growing. Track your internship tasks regularly.</p>
        </div>
      </div>

      <div className="header-right">
        <SaveStatus
          status={saveStatus}
          lastSaved={lastSaved}
          errorMessage={saveErrorMessage}
          onManualSave={onManualSave}
          onOpenDrafts={onOpenDrafts}
        />

        <div className="status-pill-group">
          <span className="status-caption">Report:</span>
          <span className={`badge badge-${reportStatus.toLowerCase().replace(/\s+/g, '-')}`}>
            {reportStatus}
          </span>
        </div>

        <NotificationBell
          role="student"
          onNotificationClick={onNotificationSelect}
        />

        <div className="user-profile-widget">
          <div className="user-avatar-circle">
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div className="user-info-text">
            <span className="user-name">{currentUser?.name || 'Student'}</span>
            <span className="user-role">Student Intern</span>
          </div>
        </div>
      </div>
    </header>
  );
}
