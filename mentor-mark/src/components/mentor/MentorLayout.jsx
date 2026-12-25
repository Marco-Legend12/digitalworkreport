import MentorSidebar from './MentorSidebar';
import MentorHeader from './MentorHeader';

export default function MentorLayout({
  children,
  currentUser,
  activeView,
  onViewChange,
  onLogout,
  onGoHome,
  pendingCount = 0,
  correctionsCount = 0,
  onNotificationSelect
}) {
  return (
    <div className="dashboard-layout">
      <MentorSidebar
        activeView={activeView}
        onViewChange={onViewChange}
        onLogout={onLogout}
        onGoHome={onGoHome}
        pendingCount={pendingCount}
        correctionsCount={correctionsCount}
      />

      <div className="dashboard-main">
        <MentorHeader
          currentUser={currentUser}
          pendingCount={pendingCount}
          onNotificationSelect={onNotificationSelect}
        />

        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  );
}
