export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="jobs-grid" aria-busy="true" aria-label="Loading job openings">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="job-card skeleton-card">
          <div className="skeleton-row">
            <span className="skeleton-pill" />
            <span className="skeleton-line short" />
          </div>
          <div className="skeleton-line title" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
          <div className="skeleton-line medium" />
          <div className="skeleton-tags">
            <span className="skeleton-pill" />
            <span className="skeleton-pill" />
            <span className="skeleton-pill" />
          </div>
        </div>
      ))}
    </div>
  );
}
