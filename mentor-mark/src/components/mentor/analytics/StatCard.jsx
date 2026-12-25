export default function StatCard({ 
  icon, 
  title, 
  value, 
  trend, 
  trendPositive = true, 
  isActive = false, 
  onClick 
}) {
  return (
    <div 
      className={`mentor-stat-card ${isActive ? 'active' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick(); }}
    >
      <div className="stat-card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="stat-icon-wrapper">
          {icon}
        </div>
        {trend && (
          <span className={`stat-trend ${trendPositive ? 'trend-up' : 'trend-neutral'}`}>
            {trend}
          </span>
        )}
      </div>

      <div className="stat-card-bottom" style={{ marginTop: '12px' }}>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{title}</div>
      </div>
    </div>
  );
}
