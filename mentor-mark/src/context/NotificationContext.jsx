import { useReducer, useEffect } from 'react';
import { NotificationContext } from './NotificationContextObject';

const NOTIFICATIONS_KEY = 'mentormark_notifications_v1';

const initialNotifications = [
  {
    id: 'notif_1',
    title: 'Work Diary Initialized',
    message: 'Your monthly internship report is active. Auto-save is tracking your daily entries.',
    type: 'info',
    recipientRole: 'student',
    reportId: 'rep_aarav_sharma',
    read: false,
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'notif_2',
    title: 'New Student Submission',
    message: 'Aarav Sharma submitted Month 1 work diary for verification.',
    type: 'warning',
    recipientRole: 'mentor',
    reportId: 'rep_aarav_sharma',
    read: false,
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'notif_3',
    title: 'Pending Review Awaiting Sign-off',
    message: 'Please review day-by-day logs and apply digital authorization signature.',
    type: 'warning',
    recipientRole: 'mentor',
    reportId: 'rep_priya_patel',
    read: false,
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    id: 'notif_4',
    title: 'Academic Term 2026-2027 Active',
    message: 'Ongoing internship reporting period through May 2027 is enabled.',
    type: 'info',
    recipientRole: 'all',
    reportId: null,
    read: true,
    timestamp: new Date(Date.now() - 86400000).toISOString()
  }
];

function notificationReducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return action.payload;

    case 'ADD_NOTIFICATION': {
      const exists = state.some(
        n => n.title === action.payload.title && 
             n.message === action.payload.message && 
             Date.now() - new Date(n.timestamp).getTime() < 5000
      );
      if (exists) return state;

      const newNotif = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        read: false,
        timestamp: new Date().toISOString(),
        ...action.payload
      };
      const updated = [newNotif, ...state];
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      return updated;
    }

    case 'MARK_AS_READ': {
      const updated = state.map(item =>
        item.id === action.payload ? { ...item, read: true } : item
      );
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      return updated;
    }

    case 'MARK_ALL_AS_READ': {
      const updated = state.map(item =>
        !action.payload || item.recipientRole === action.payload || item.recipientRole === 'all'
          ? { ...item, read: true }
          : item
      );
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
      return updated;
    }

    case 'CLEAR_ALL': {
      localStorage.removeItem(NOTIFICATIONS_KEY);
      return [];
    }

    default:
      return state;
  }
}

export function NotificationProvider({ children }) {
  const [notifications, dispatch] = useReducer(notificationReducer, [], () => {
    try {
      const raw = localStorage.getItem(NOTIFICATIONS_KEY);
      if (!raw) {
        localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(initialNotifications));
        return initialNotifications;
      }
      return JSON.parse(raw);
    } catch {
      return initialNotifications;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    } catch (err) {
      void err;
    }
  }, [notifications]);

  const addNotification = (notif) => {
    dispatch({ type: 'ADD_NOTIFICATION', payload: notif });
  };

  const markAsRead = (id) => {
    dispatch({ type: 'MARK_AS_READ', payload: id });
  };

  const markAllAsRead = (role) => {
    dispatch({ type: 'MARK_ALL_AS_READ', payload: role });
  };

  const clearAll = () => {
    dispatch({ type: 'CLEAR_ALL' });
  };

  const getUnreadCount = (role) => {
    return notifications.filter(
      n => !n.read && (!role || n.recipientRole === role || n.recipientRole === 'all')
    ).length;
  };

  const getRoleNotifications = (role) => {
    return notifications.filter(
      n => !role || n.recipientRole === role || n.recipientRole === 'all'
    );
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearAll,
        getUnreadCount,
        getRoleNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
