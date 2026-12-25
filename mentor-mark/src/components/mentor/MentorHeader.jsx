import NotificationBell from '../notifications/NotificationBell';

export default function MentorHeader({
  currentUser,
  pendingCount = 0,
  onNotificationSelect
}) {
  return (
    <header className="dashboard-header no-print">
      <div className="header-left">
        <div>
          <h2 className="header-greeting">Welcome, {currentUser?.name || 'Dr. Rajesh Deshmukh'}! 🎓</h2>
          <p className="header-sub">Review academic submissions, provide feedback, and digitally sign reports.</p>
        </div>
      </div>

      <div className="header-right">
        {pendingCount > 0 && (
          <div className="status-pill-group">
            <span className="status-caption">Pending:</span>
            <span className="badge badge-submitted">{pendingCount} Action Required</span>
          </div>
        )}

        <NotificationBell
          role="mentor"
          onNotificationClick={onNotificationSelect}
        />

        <div className="user-profile-widget">
          <div className="user-avatar-circle" style={{ background: 'var(--gold)', color: 'var(--bg-main)' }}>
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'M'}
          </div>
          <div className="user-info-text">
            <span className="user-name">{currentUser?.name || 'Dr. Rajesh Deshmukh'}</span>
            <span className="user-role">Industry Mentor</span>
          </div>
        </div>
      </div>
    </header>
  );
}
