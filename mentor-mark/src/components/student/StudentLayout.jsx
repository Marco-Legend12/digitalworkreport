import StudentSidebar from './StudentSidebar';
import StudentHeader from './StudentHeader';

export default function StudentLayout({
  children,
  currentUser,
  activeView,
  onViewChange,
  onLogout,
  onGoHome,
  reportStatus,
  saveStatus,
  lastSaved,
  saveErrorMessage,
  onManualSave,
  onNotificationSelect
}) {
  return (
    <div className="dashboard-layout">
      <StudentSidebar
        activeView={activeView}
        onViewChange={onViewChange}
        onLogout={onLogout}
        onGoHome={onGoHome}
        reportStatus={reportStatus}
      />

      <div className="dashboard-main">
        <StudentHeader
          currentUser={currentUser}
          reportStatus={reportStatus}
          saveStatus={saveStatus}
          lastSaved={lastSaved}
          saveErrorMessage={saveErrorMessage}
          onManualSave={onManualSave}
          onNotificationSelect={onNotificationSelect}
          onOpenDrafts={() => onViewChange('drafts')}
        />

        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  );
}
