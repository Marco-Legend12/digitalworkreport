export function MonthlySubmissionsChart({ data = [] }) {
  const maxVal = Math.max(...data.map(d => d.count), 5);

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h4 className="chart-title">Academic Monthly Submissions</h4>
        <span className="badge badge-draft">Current Term</span>
      </div>

      <div className="bar-chart-visual">
        {data.map((item, idx) => {
          const heightPercent = Math.max((item.count / maxVal) * 100, 10);
          return (
            <div key={idx} className="bar-col">
              <span className="bar-val">{item.count}</span>
              <div 
                className="bar-pill" 
                style={{ height: `${heightPercent}%` }}
                title={`${item.month}: ${item.count} submissions`}
              ></div>
              <span className="bar-label">{item.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StatusDistributionChart({ distribution = {} }) {
  const total = Object.values(distribution).reduce((acc, curr) => acc + curr, 0) || 1;

  const statuses = [
    { key: 'Draft', label: 'Drafts', count: distribution.Draft || 0, class: 'fill-draft' },
    { key: 'Submitted', label: 'Submitted (Pending)', count: distribution.Submitted || 0, class: 'fill-submitted' },
    { key: 'Correction Requested', label: 'In Correction', count: distribution['Correction Requested'] || 0, class: 'fill-correction' },
    { key: 'Approved', label: 'Approved', count: distribution.Approved || 0, class: 'fill-approved' },
    { key: 'Signed', label: 'Digitally Signed', count: distribution.Signed || 0, class: 'fill-signed' }
  ];

  return (
    <div className="chart-card">
      <div className="chart-header">
        <h4 className="chart-title">Report Status Distribution</h4>
        <span className="badge badge-submitted">{total} Reports</span>
      </div>

      <div className="distribution-list">
        {statuses.map(st => {
          const percentage = Math.round((st.count / total) * 100);
          return (
            <div key={st.key} className="dist-row">
              <div className="dist-meta">
                <span>{st.label}</span>
                <strong>{st.count} ({percentage}%)</strong>
              </div>
              <div className="dist-bar-track">
                <div 
                  className={`dist-bar-fill ${st.class}`} 
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
