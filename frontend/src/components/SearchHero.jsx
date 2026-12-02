import { Search, X, Sparkles, ArrowRight } from 'lucide-react';

const QUICK_SEARCH_TERMS = ['Java', 'Spring Boot', 'MongoDB', 'React', 'Docker', 'Python'];

export function SearchHero({
  searchInput,
  activeQuery,
  totalCount,
  isSearching,
  onSearchInputChange,
  onSubmitSearch,
  onClearSearch,
  onQuickSearch,
}) {
  return (
    <section className="search-hero" id="top">
      <div className="container">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={14} />
            <span>Atlas Full-Text Job Discovery</span>
          </div>
          <h1 className="hero-title">
            Find your next engineering role,{' '}
            <span className="hero-highlight">matched by stack &amp; craft.</span>
          </h1>
          <p className="hero-subtitle">
            Browse live openings from MongoDB or run instant full-text search across job profiles,
            descriptions, and tech stacks.
          </p>

          <form
            className="search-bar"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitSearch(searchInput);
            }}
            role="search"
            aria-label="Search job posts"
          >
            <Search size={19} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              className="search-input"
              placeholder="Search role, tech stack, or keyword (e.g. Java, Spring Boot, React)…"
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              aria-label="Search jobs by keyword"
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear"
                onClick={onClearSearch}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary search-submit"
              disabled={isSearching}
            >
              <span>{isSearching ? 'Searching…' : 'Search'}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          <div className="hero-meta-row">
            <div className="quick-chips" aria-label="Popular searches">
              <span className="quick-label">Try:</span>
              {QUICK_SEARCH_TERMS.map((term) => {
                const isSelected = activeQuery.toLowerCase() === term.toLowerCase();
                return (
                  <button
                    key={term}
                    type="button"
                    className={`quick-chip ${isSelected ? 'active' : ''}`}
                    onClick={() => onQuickSearch(term)}
                  >
                    {term}
                  </button>
                );
              })}
            </div>

            <div className="hero-count-pill">
              <span className="count-dot" />
              <span>
                {activeQuery
                  ? `Search: "${activeQuery}" · ${totalCount} ${totalCount === 1 ? 'match' : 'matches'} (sorted by exp, max 5)`
                  : `${totalCount} open ${totalCount === 1 ? 'position' : 'positions'}`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
