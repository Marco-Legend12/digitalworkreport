import { 
  DashboardIcon, 
  FileTextIcon, 
  ClockIcon, 
  PrinterIcon, 
  LogOutIcon,
  HomeIcon,
  SaveIcon,
  BellIcon
} from '../common/Icons';

export default function StudentSidebar({ 
  activeView, 
  onViewChange, 
  onLogout, 
  onGoHome, 
  reportStatus = 'Draft' 
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon size={18} /> },
    { 
      id: 'report', 
      label: 'Work Diary Form', 
      icon: <FileTextIcon size={18} />,
      badge: reportStatus === 'Correction Requested' ? '!' : null,
      badgeClass: 'badge-correction-requested'
    },
    { id: 'drafts', label: 'Drafts & Auto-Save', icon: <SaveIcon size={18} /> },
    { id: 'timeline', label: 'Activity Timeline', icon: <ClockIcon size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <BellIcon size={18} /> },
    { id: 'preview', label: 'Printable Preview', icon: <PrinterIcon size={18} /> }
  ];

  return (
    <aside className="sidebar no-print">
      <div className="sidebar-brand" onClick={onGoHome} style={{ cursor: 'pointer' }}>
        <div className="brand-logo">MM</div>
        <div className="brand-text">
          <h2 className="brand-title">MentorMark</h2>
          <span className="brand-portal-label">Student Portal</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Navigation</div>
        {navItems.map(item => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            onClick={() => onViewChange(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
            {item.badge && (
              <span className={`badge ${item.badgeClass}`} style={{ marginLeft: 'auto' }}>
                {item.badge}
              </span>
            )}
          </button>
        ))}

        <div className="nav-section-title" style={{ marginTop: 'var(--space-6)' }}>Quick Actions</div>
        <button
          type="button"
          className="nav-item"
          onClick={onGoHome}
        >
          <span className="nav-icon"><HomeIcon size={18} /></span>
          <span className="nav-label">Public Home</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <button
          type="button"
          className="nav-item"
          onClick={onLogout}
          style={{ color: 'var(--danger)' }}
        >
          <span className="nav-icon"><LogOutIcon size={18} /></span>
          <span className="nav-label">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
