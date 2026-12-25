import { useMemo } from 'react';
import StatCard from './StatCard';
import { MonthlySubmissionsChart, StatusDistributionChart } from './ReportChart';
import { 
  FileTextIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  AlertTriangleIcon, 
  ShieldIcon 
} from '../../common/Icons';

export default function AnalyticsDashboard({ reports = [], activeFilter = 'all', onSelectFilter }) {
  const analytics = useMemo(() => {
    const total = reports.length;
    const pending = reports.filter(r => r.workflowStatus === 'Submitted').length;
    const approved = reports.filter(r => r.workflowStatus === 'Approved').length;
    const corrections = reports.filter(r => r.workflowStatus === 'Correction Requested').length;
    const signed = reports.filter(r => r.workflowStatus === 'Signed').length;

    const distribution = {
      Draft: reports.filter(r => r.workflowStatus === 'Draft').length,
      Submitted: pending,
      'Correction Requested': corrections,
      Approved: approved,
      Signed: signed
    };

    const monthlyData = [
      { month: 'Month 1', count: Math.max(total, 1) },
      { month: 'Month 2', count: Math.max(Math.floor(total * 0.75), 1) },
      { month: 'Month 3', count: Math.max(Math.floor(total * 0.5), 0) },
      { month: 'Month 4', count: Math.max(Math.floor(total * 0.25), 0) }
    ];

    return {
      total,
      pending,
      approved,
      corrections,
      signed,
      distribution,
      monthlyData
    };
  }, [reports]);

  return (
    <div className="analytics-section" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div className="mentor-analytics-grid">
        <StatCard
          icon={<FileTextIcon size={22} />}
          title="Total Reports"
          value={analytics.total}
          trend="+100% active"
          isActive={activeFilter === 'all'}
          onClick={() => onSelectFilter('all')}
        />
        <StatCard
          icon={<ClockIcon size={22} />}
          title="Pending Reviews"
          value={analytics.pending}
          trend={analytics.pending > 0 ? 'Requires action' : 'All clear'}
          trendPositive={analytics.pending === 0}
          isActive={activeFilter === 'Submitted'}
          onClick={() => onSelectFilter('Submitted')}
        />
        <StatCard
          icon={<AlertTriangleIcon size={22} />}
          title="Correction Requests"
          value={analytics.corrections}
          trend={analytics.corrections > 0 ? 'In revision' : 'Zero revisions'}
          trendPositive={false}
          isActive={activeFilter === 'Correction Requested'}
          onClick={() => onSelectFilter('Correction Requested')}
        />
        <StatCard
          icon={<CheckCircleIcon size={22} />}
          title="Approved Reports"
          value={analytics.approved}
          trend="Ready for signing"
          trendPositive={true}
          isActive={activeFilter === 'Approved'}
          onClick={() => onSelectFilter('Approved')}
        />
        <StatCard
          icon={<ShieldIcon size={22} />}
          title="Digitally Signed"
          value={analytics.signed}
          trend="Complete"
          trendPositive={true}
          isActive={activeFilter === 'Signed'}
          onClick={() => onSelectFilter('Signed')}
        />
      </div>

      <div className="charts-row">
        <MonthlySubmissionsChart data={analytics.monthlyData} />
        <StatusDistributionChart distribution={analytics.distribution} />
      </div>
    </div>
  );
}
