import { AlertTriangleIcon } from './Icons';

export default function ValidationSummary({ summary = [] }) {
  if (!summary || summary.length === 0) return null;

  return (
    <div className="validation-summary-card" role="alert">
      <div className="validation-summary-header">
        <AlertTriangleIcon size={18} className="warning-icon" />
        <h4 className="validation-summary-title">
          Please resolve {summary.length} {summary.length === 1 ? 'issue' : 'issues'} before submitting:
        </h4>
      </div>
      <ul className="validation-summary-list">
        {summary.map((msg, index) => (
          <li key={index} className="validation-summary-item">
            {msg}
          </li>
        ))}
      </ul>
    </div>
  );
}
