function Home({ onGoToLogin, currentUser, onGoToDashboard }) {
  return (
    <div className="home-container">
      <section className="home-hero">
        <div className="home-hero-badge">Internship Work Report  & Verification</div>
        <h1 className="home-hero-title">Welcome to MentorMark</h1>
        <p className="home-hero-subtitle">
          A simple, paperless platform for students to record weekly internship tasks
          and get them reviewed and digitally signed by industry mentors.
        </p>

        <div className="home-cta-group">
          {currentUser ? (
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={onGoToDashboard}
            >
              Open Dashboard ({currentUser.role === 'student' ? 'Student Portal' : 'Mentor Portal'})
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onGoToLogin('student')}
              >
                Student: Create Work Report
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => onGoToLogin('mentor')}
              >
                Mentor: Review & Sign
              </button>
            </>
          )}
        </div>
      </section>

      <section className="home-features-grid">
        <div className="feature-card">
          <div className="feature-icon">📝</div>
          <h3>Day-Wise Work Logs</h3>
          <p>
            Record your progress day-by-day with
            custom 5-day or 6-day as per the company work schedules.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>1-Click Date Generator</h3>
          <p>
            Auto-generate sequential calendar dates for entire months in a single click,
            saving time from manual clicking.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">✍️</div>
          <h3>Mentor Review & Digital Sign-off</h3>
          <p>
            Mentors can review entries, request corrections, approve, and draw
            their authorization signature on canvas.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🖨️</div>
          <h3>Printable College Report</h3>
          <p>
            Export clean, formal A4 university work report sheets ready
            to print or save as PDF.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
