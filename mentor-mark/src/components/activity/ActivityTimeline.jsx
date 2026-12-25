import { useState, useMemo } from 'react';
import ActivityItem from './ActivityItem';
import { getActivities } from '../../utils/activityLogger';
import { ClockIcon, FilterIcon } from '../common/Icons';

export default function ActivityTimeline({ reportId = null, title = "Report Activity Timeline" }) {
  const [filterRole, setFilterRole] = useState('all');

  const activities = useMemo(() => {
    const list = getActivities(reportId);
    if (filterRole === 'all') return list;
    return list.filter(item => item.role === filterRole);
  }, [reportId, filterRole]);

  return (
    <div className="activity-timeline-container card">
      <div className="card-header">
        <div className="header-left">
          <ClockIcon size={20} className="header-icon" />
          <h3 className="card-title">{title}</h3>
          <span className="badge badge-draft">{activities.length} Events</span>
        </div>

        <div className="header-right">
          <div className="filter-pill-group">
            <FilterIcon size={14} className="filter-icon" />
            <button
              type="button"
              className={`pill-btn ${filterRole === 'all' ? 'active' : ''}`}
              onClick={() => setFilterRole('all')}
            >
              All
            </button>
            <button
              type="button"
              className={`pill-btn ${filterRole === 'student' ? 'active' : ''}`}
              onClick={() => setFilterRole('student')}
            >
              Student
            </button>
            <button
              type="button"
              className={`pill-btn ${filterRole === 'mentor' ? 'active' : ''}`}
              onClick={() => setFilterRole('mentor')}
            >
              Mentor
            </button>
          </div>
        </div>
      </div>

      <div className="timeline-body">
        {activities.length === 0 ? (
          <div className="empty-state">
            <ClockIcon size={32} />
            <p>No activity records logged yet.</p>
          </div>
        ) : (
          <div className="timeline-track">
            {activities.map(act => (
              <ActivityItem key={act.id} activity={act} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
