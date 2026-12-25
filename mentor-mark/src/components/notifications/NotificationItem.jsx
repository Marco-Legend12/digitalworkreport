import { CheckIcon, AlertTriangleIcon, CheckCircleIcon, FileTextIcon } from '../common/Icons';

export default function NotificationItem({ notification, onMarkRead, onSelect }) {
  const getIcon = (type) => {
    switch (type) {
      case 'warning':
        return <AlertTriangleIcon size={14} className="text-warning" />;
      case 'success':
        return <CheckCircleIcon size={14} className="text-success" />;
      default:
        return <FileTextIcon size={14} className="text-info" />;
    }
  };

  const formattedTime = new Date(notification.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div 
      className={`notification-item ${notification.read ? 'read' : 'unread'}`}
      onClick={() => onSelect && onSelect(notification)}
    >
      <div className="notif-indicator-col">
        {!notification.read && <span className="unread-dot"></span>}
        <div className="notif-type-icon">{getIcon(notification.type)}</div>
      </div>

      <div className="notif-content-col">
        <div className="notif-title-row">
          <h5 className="notif-title">{notification.title}</h5>
          <span className="notif-time">{formattedTime}</span>
        </div>
        <p className="notif-message">{notification.message}</p>
      </div>

      {!notification.read && (
        <button
          type="button"
          className="notif-mark-btn"
          title="Mark as read"
          onClick={(e) => {
            e.stopPropagation();
            onMarkRead(notification.id);
          }}
        >
          <CheckIcon size={13} />
        </button>
      )}
    </div>
  );
}
