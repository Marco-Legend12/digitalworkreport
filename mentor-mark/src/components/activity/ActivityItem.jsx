import { 
  FileTextIcon, 
  EditIcon, 
  SendIcon, 
  AlertTriangleIcon, 
  CheckCircleIcon, 
  ShieldIcon 
} from '../common/Icons';
import { ACTION_TYPES } from '../../utils/activityLogger';

export default function ActivityItem({ activity }) {
  const getActionMeta = (action) => {
    switch (action) {
      case ACTION_TYPES.REPORT_CREATED:
        return {
          icon: <FileTextIcon size={16} />,
          badgeClass: 'badge-draft',
          label: 'Report Created'
        };
      case ACTION_TYPES.REPORT_EDITED:
        return {
          icon: <EditIcon size={16} />,
          badgeClass: 'badge-draft',
          label: 'Report Modified'
        };
      case ACTION_TYPES.REPORT_SUBMITTED:
        return {
          icon: <SendIcon size={16} />,
          badgeClass: 'badge-submitted',
          label: 'Submitted for Review'
        };
      case ACTION_TYPES.CORRECTION_REQUESTED:
        return {
          icon: <AlertTriangleIcon size={16} />,
          badgeClass: 'badge-correction-requested',
          label: 'Correction Requested'
        };
      case ACTION_TYPES.REPORT_RESUBMITTED:
        return {
          icon: <SendIcon size={16} />,
          badgeClass: 'badge-submitted',
          label: 'Resubmitted'
        };
      case ACTION_TYPES.REPORT_APPROVED:
        return {
          icon: <CheckCircleIcon size={16} />,
          badgeClass: 'badge-approved',
          label: 'Report Approved'
        };
      case ACTION_TYPES.DIGITAL_SIGNATURE_COMPLETED:
        return {
          icon: <ShieldIcon size={16} />,
          badgeClass: 'badge-signed',
          label: 'Digitally Signed'
        };
      default:
        return {
          icon: <FileTextIcon size={16} />,
          badgeClass: 'badge-draft',
          label: 'Activity Logged'
        };
    }
  };

  const meta = getActionMeta(activity.action);
  const formattedTime = new Date(activity.timestamp).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="activity-timeline-item">
      <div className="timeline-node">
        <div className="timeline-icon-circle">
          {meta.icon}
        </div>
        <div className="timeline-connector-line"></div>
      </div>

      <div className="timeline-content-card">
        <div className="timeline-header">
          <div className="timeline-title-row">
            <span className={`badge ${meta.badgeClass}`}>{meta.label}</span>
            <span className="timeline-user">
              {activity.performedBy} ({activity.role})
            </span>
          </div>
          <span className="timeline-timestamp">{formattedTime}</span>
        </div>

        <p className="timeline-description">{activity.description}</p>

        {activity.correctionNote && (
          <div className="timeline-correction-callout">
            <div className="callout-label">Mentor Instructions:</div>
            <p className="callout-text">"{activity.correctionNote}"</p>
          </div>
        )}
      </div>
    </div>
  );
}
