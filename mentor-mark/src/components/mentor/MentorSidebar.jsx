import { 
  DashboardIcon, 
  FileTextIcon, 
  ClockIcon, 
  AlertTriangleIcon, 
  CheckCircleIcon, 
  BarChart3Icon, 
  BellIcon, 
  UserIcon, 
  LogOutIcon,
  HomeIcon
} from '../common/Icons';

export default function MentorSidebar({ 
  activeView, 
  onViewChange, 
  onLogout, 
  onGoHome, 
  pendingCount = 0,
  correctionsCount = 0 
}) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: <DashboardIcon size={18} /> },
    { id: 'reports', label: 'All Reports', icon: <FileTextIcon size={18} /> },
    { 
      id: 'pending', 
      label: 'Pending Reviews', 
      icon: <ClockIcon size={18} />,
      badge: pendingCount > 0 ? pendingCount : null,
      badgeClass: 'badge-submitted'
    },
    { 
      id: 'corrections', 
      label: 'Corrections', 
      icon: <AlertTriangleIcon size={18} />,
      badge: correctionsCount > 0 ? correctionsCount : null,
      badgeClass: 'badge-correction-requested'
    },
    { id: 'approved', label: 'Approved Reports', icon: <CheckCircleIcon size={18} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3Icon size={18} /> },
    { id: 'activity', label: 'Activity History', icon: <ClockIcon size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <BellIcon size={18} /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon size={18} /> }
  ];

  return (
    <aside className="sidebar no-print">
      <div className="sidebar-brand" onClick={onGoHome} style={{ cursor: 'pointer' }}>
        <div className="brand-logo">MM</div>
        <div className="brand-text">
          <h2 className="brand-title">MentorMark</h2>
          <span className="brand-portal-label">Industry Mentor Portal</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Mentor Controls</div>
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

        <div className="nav-section-title" style={{ marginTop: 'var(--space-6)' }}>Platform</div>
        <button
          type="button"
          className="nav-item"
          onClick={onGoHome}
        >
          <span className="nav-icon"><HomeIcon size={18} /></span>
          <span className="nav-label">Public Landing Page</span>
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
