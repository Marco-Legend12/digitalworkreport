import { useState } from 'react';
import NotificationItem from './NotificationItem';
import { useNotifications } from '../../context/useNotifications';
import { BellIcon, CheckIcon } from '../common/Icons';

export default function NotificationPanel({ role, onClose, onNotificationClick, isInline = false }) {
  const { getRoleNotifications, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const [filter, setFilter] = useState('all');

  const allList = getRoleNotifications(role);
  const filteredList = filter === 'unread' ? allList.filter(n => !n.read) : allList;
  const unreadCount = allList.filter(n => !n.read).length;

  return (
    <div className={isInline ? "notification-panel-inline" : "notification-panel-dropdown"}>
      <div className="notif-panel-header">
        <div className="notif-panel-title">
          <BellIcon size={16} />
          <span>Notifications</span>
          <span className="badge badge-submitted">{unreadCount} unread</span>
        </div>

        <div className="notif-header-actions">
          <button
            type="button"
            className="text-btn"
            onClick={() => markAllAsRead(role)}
            title="Mark all as read"
          >
            <CheckIcon size={13} />
            <span>Mark all read</span>
          </button>
        </div>
      </div>

      <div className="notif-filter-tabs">
        <button
          type="button"
          className={`notif-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({allList.length})
        </button>
        <button
          type="button"
          className={`notif-tab ${filter === 'unread' ? 'active' : ''}`}
          onClick={() => setFilter('unread')}
        >
          Unread ({unreadCount})
        </button>
      </div>

      <div className="notif-panel-list">
        {filteredList.length === 0 ? (
          <div className="notif-empty-state">
            <BellIcon size={24} className="muted-icon" />
            <p>No notifications found.</p>
          </div>
        ) : (
          filteredList.map(item => (
            <NotificationItem
              key={item.id}
              notification={item}
              onMarkRead={markAsRead}
              onSelect={(n) => {
                markAsRead(n.id);
                if (onNotificationClick) onNotificationClick(n);
                if (onClose) onClose();
              }}
            />
          ))
        )}
      </div>

      {allList.length > 0 && (
        <div className="notif-panel-footer">
          <button type="button" className="text-btn danger" onClick={clearAll}>
            Clear History
          </button>
        </div>
      )}
    </div>
  );
}
