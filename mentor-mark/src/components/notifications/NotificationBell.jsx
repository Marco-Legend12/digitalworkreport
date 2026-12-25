import { useState, useRef, useEffect } from 'react';
import { BellIcon } from '../common/Icons';
import { useNotifications } from '../../context/useNotifications';
import NotificationPanel from './NotificationPanel';

export default function NotificationBell({ role, onNotificationClick }) {
  const [isOpen, setIsOpen] = useState(false);
  const { getUnreadCount } = useNotifications();
  const unreadCount = getUnreadCount(role);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="notification-bell-container" ref={containerRef}>
      <button
        type="button"
        className={`icon-btn ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="View notifications"
        title="Notifications"
      >
        <BellIcon size={18} />
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <NotificationPanel
          role={role}
          onClose={() => setIsOpen(false)}
          onNotificationClick={onNotificationClick}
        />
      )}
    </div>
  );
}
