import { SlidersHorizontal, X } from 'lucide-react';
import { EXP_FILTERS, SORT_OPTIONS } from '../utils/jobFilters';

export function FilterBar({
  expFilter,
  techFilter,
  sortBy,
  availableTechs,
  activeQuery,
  onExpChange,
  onTechChange,
  onSortChange,
  onResetAll,
}) {
  const hasFilters = expFilter !== 'all' || Boolean(techFilter) || Boolean(activeQuery);

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <span className="filter-label">
          <SlidersHorizontal size={14} />
          <span>Experience</span>
        </span>
        <div className="segmented-pills" role="group" aria-label="Filter by experience level">
          {EXP_FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`pill-btn ${expFilter === item.key ? 'active' : ''}`}
              onClick={() => onExpChange(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-right">
        {techFilter && (
          <button
            type="button"
            className="active-tech-chip"
            onClick={() => onTechChange('')}
            title="Remove tech filter"
          >
            <span>Tech: {techFilter}</span>
            <X size={13} />
          </button>
        )}

        {hasFilters && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onResetAll}>
            Reset
          </button>
        )}

        <label className="sort-select-wrap">
          <span className="sr-only">Sort jobs</span>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort job listings"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {availableTechs.length > 0 && (
        <div className="tech-filter-ribbon" aria-label="Filter by technology">
          {availableTechs.map(({ name, count }) => {
            const active = techFilter.toLowerCase() === name.toLowerCase();
            return (
              <button
                key={name}
                type="button"
                className={`tech-ribbon-btn ${active ? 'active' : ''}`}
                onClick={() => onTechChange(active ? '' : name)}
              >
                <span>{name}</span>
                <span className="tech-count">{count}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
