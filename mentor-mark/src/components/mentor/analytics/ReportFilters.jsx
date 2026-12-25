import { SearchIcon } from '../../common/Icons';

export default function ReportFilters({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortChange,
  statusCounts = {}
}) {
  const filterOptions = [
    { key: 'all', label: 'All Reports', count: statusCounts.all || 0 },
    { key: 'Submitted', label: 'Pending Reviews', count: statusCounts.Submitted || 0 },
    { key: 'Correction Requested', label: 'Corrections', count: statusCounts['Correction Requested'] || 0 },
    { key: 'Approved', label: 'Approved', count: statusCounts.Approved || 0 },
    { key: 'Signed', label: 'Signed', count: statusCounts.Signed || 0 }
  ];

  return (
    <div className="reports-filter-bar">
      <div className="search-input-wrapper" style={{ flex: '1 1 260px' }}>
        <SearchIcon size={16} className="search-icon" />
        <input
          type="text"
          className="search-input"
          placeholder="Search by student, roll number, or company..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-pills">
        {filterOptions.map(opt => (
          <button
            key={opt.key}
            type="button"
            className={`filter-pill ${statusFilter === opt.key ? 'active' : ''}`}
            onClick={() => onStatusFilterChange(opt.key)}
          >
            {opt.label} ({opt.count})
          </button>
        ))}
      </div>

      <div className="sort-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <label htmlFor="mentor-sort" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
          Sort:
        </label>
        <select
          id="mentor-sort"
          className="form-select"
          style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--text-xs)' }}
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
        >
          <option value="newest">Newest Submission</option>
          <option value="oldest">Oldest Submission</option>
          <option value="name">Student Name (A-Z)</option>
        </select>
      </div>
    </div>
  );
}
