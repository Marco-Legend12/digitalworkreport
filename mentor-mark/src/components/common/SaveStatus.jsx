import { RefreshCwIcon, CheckIcon, AlertTriangleIcon, SaveIcon } from './Icons';

export default function SaveStatus({ status, lastSaved, errorMessage, onManualSave, onOpenDrafts }) {
  const formatTime = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div 
      className={`auto-save-pill ${status}`}
      onClick={onOpenDrafts}
      style={{ cursor: onOpenDrafts ? 'pointer' : 'default' }}
      title="Click to view Drafts & Auto-Save details"
    >
      {status === 'saving' && (
        <>
          <RefreshCwIcon size={14} className="spin" />
          <span>Saving draft...</span>
        </>
      )}

      {status === 'saved' && (
        <>
          <CheckIcon size={14} />
          <span>Saved {lastSaved ? `at ${formatTime(lastSaved)}` : 'to draft'}</span>
        </>
      )}

      {status === 'error' && (
        <>
          <AlertTriangleIcon size={14} />
          <span>{errorMessage || 'Save error'}</span>
          {onManualSave && (
            <button 
              type="button" 
              onClick={(e) => {
                e.stopPropagation();
                onManualSave();
              }} 
              className="save-retry-link"
            >
              Retry
            </button>
          )}
        </>
      )}

      {status === 'idle' && (
        <>
          <SaveIcon size={14} />
          <span>{lastSaved ? `Draft: ${formatTime(lastSaved)}` : 'Auto-save active'}</span>
        </>
      )}
    </div>
  );
}
