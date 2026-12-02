import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  RefreshCw,
  Sparkles,
  SearchX,
  Plus,
  Server,
} from 'lucide-react';
import {
  addPost,
  fetchAllPosts,
  getApiBaseUrl,
  normalizePost,
  searchPosts,
  setApiBaseUrl as persistApiBaseUrl,
} from './api/jobsApi';
import { SAMPLE_JOBS } from './data/sampleJobs';
import { extractUniqueTechs, filterAndSortPosts } from './utils/jobFilters';
import { Navbar } from './components/Navbar';
import { SearchHero } from './components/SearchHero';
import { FilterBar } from './components/FilterBar';
import { JobCard } from './components/JobCard';
import { JobDetailModal } from './components/JobDetailModal';
import { PostJobModal } from './components/PostJobModal';
import { SkeletonGrid } from './components/SkeletonGrid';
import { Toast } from './components/Toast';

export default function App() {
  const [apiBaseUrl, setApiBaseUrl] = useState(() => getApiBaseUrl());
  const [connectionStatus, setConnectionStatus] = useState('loading'); // 'loading' | 'connected' | 'offline'
  const [demoMode, setDemoMode] = useState(false);
  const [demoJobs, setDemoJobs] = useState(SAMPLE_JOBS);

  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [expFilter, setExpFilter] = useState('all');
  const [techFilter, setTechFilter] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const [selectedPost, setSelectedPost] = useState(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [toast, setToast] = useState(null);

  const abortRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3800);
  }, []);

  const runDemoSearch = useCallback(
    (query) => {
      const trimmed = query.trim().toLowerCase();
      if (!trimmed) return demoJobs;
      return demoJobs
        .filter(
          (job) =>
            job.profile.toLowerCase().includes(trimmed) ||
            job.desc.toLowerCase().includes(trimmed) ||
            job.techs.some((t) => t.toLowerCase().includes(trimmed))
        )
        .sort((a, b) => a.exp - b.exp)
        .slice(0, 5);
    },
    [demoJobs]
  );

  const loadJobs = useCallback(
    async (query = '', targetUrl = apiBaseUrl, isDemo = demoMode) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      const trimmed = query.trim();
      setIsLoading(true);
      setLoadError('');

      if (isDemo) {
        setPosts(runDemoSearch(trimmed));
        setActiveQuery(trimmed);
        setConnectionStatus('connected');
        setIsLoading(false);
        return;
      }

      setConnectionStatus('loading');
      try {
        const data = trimmed
          ? await searchPosts(trimmed, targetUrl, controller.signal)
          : await fetchAllPosts(targetUrl, controller.signal);

        setPosts(data);
        setActiveQuery(trimmed);
        setConnectionStatus('connected');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setConnectionStatus('offline');
        setLoadError(err.message || 'Could not reach Spring Boot backend.');
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [apiBaseUrl, demoMode, runDemoSearch]
  );

  useEffect(() => {
    loadJobs('', apiBaseUrl, demoMode);
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [apiBaseUrl, demoMode, loadJobs]);

  const handleSubmitSearch = (text) => {
    const trimmed = text.trim();
    setTechFilter('');
    loadJobs(trimmed);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setTechFilter('');
    loadJobs('');
  };

  const handleQuickSearch = (term) => {
    if (activeQuery.toLowerCase() === term.toLowerCase()) {
      handleClearSearch();
      return;
    }
    setSearchInput(term);
    setTechFilter('');
    loadJobs(term);
  };

  const handleSaveApiUrl = (nextUrl) => {
    const saved = persistApiBaseUrl(nextUrl);
    setDemoMode(false);
    setApiBaseUrl(saved);
    showToast(`Backend URL set to ${saved}`);
  };

  const handleToggleDemoMode = (enabled) => {
    setDemoMode(enabled);
    setLoadError('');
    showToast(
      enabled
        ? 'Demo preview enabled with sample job listings.'
        : `Switched back to live backend (${apiBaseUrl}).`
    );
  };

  const handleCreatePost = async (formPost) => {
    setIsSubmitting(true);
    setSubmitError('');

    if (demoMode) {
      const normalized = normalizePost(formPost);
      setDemoJobs((prev) => [normalized, ...prev]);
      setIsSubmitting(false);
      setIsPostModalOpen(false);
      setSearchInput('');
      setActiveQuery('');
      setPosts((prev) => [normalized, ...prev]);
      showToast('Post added successfully! (Demo Mode)');
      return true;
    }

    try {
      const result = await addPost(formPost, apiBaseUrl);
      setIsPostModalOpen(false);
      setSearchInput('');
      setTechFilter('');
      showToast(result.message || 'Post added successfully!');
      await loadJobs('', apiBaseUrl, false);
      return true;
    } catch (err) {
      setSubmitError(err.message || 'Failed to publish job post.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableTechs = useMemo(() => extractUniqueTechs(posts, 10), [posts]);

  const visiblePosts = useMemo(
    () =>
      filterAndSortPosts(posts, {
        expFilter,
        techFilter,
        sortBy,
      }),
    [posts, expFilter, techFilter, sortBy]
  );

  const handleResetAll = () => {
    setExpFilter('all');
    setTechFilter('');
    setSortBy('default');
    if (activeQuery) {
      setSearchInput('');
      loadJobs('');
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        apiBaseUrl={apiBaseUrl}
        connectionStatus={connectionStatus}
        demoMode={demoMode}
        onSaveApiUrl={handleSaveApiUrl}
        onRetryConnection={() => loadJobs(activeQuery)}
        onToggleDemoMode={handleToggleDemoMode}
        onOpenPostModal={() => {
          setSubmitError('');
          setIsPostModalOpen(true);
        }}
      />

      <main className="main-content">
        <SearchHero
          searchInput={searchInput}
          activeQuery={activeQuery}
          totalCount={visiblePosts.length}
          isSearching={isLoading && Boolean(searchInput.trim())}
          onSearchInputChange={setSearchInput}
          onSubmitSearch={handleSubmitSearch}
          onClearSearch={handleClearSearch}
          onQuickSearch={handleQuickSearch}
        />

        <section className="listings-section container" aria-label="Job listings">
          {demoMode && (
            <div className="banner banner-demo">
              <div className="banner-left">
                <Sparkles size={17} />
                <span>
                  <strong>Demo Preview Active</strong> — Viewing local sample data. Connect your
                  Spring Boot API at <code>{apiBaseUrl}</code> anytime.
                </span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => handleToggleDemoMode(false)}
              >
                Use Live API
              </button>
            </div>
          )}

          {!demoMode && loadError && (
            <div className="banner banner-error" role="alert">
              <div className="banner-left">
                <AlertTriangle size={18} />
                <div>
                  <strong>Could not connect to Spring Boot backend</strong>
                  <p className="banner-detail">{loadError}</p>
                </div>
              </div>
              <div className="banner-actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => loadJobs(activeQuery)}
                >
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleToggleDemoMode(true)}
                >
                  <Sparkles size={14} />
                  <span>Try Demo Preview</span>
                </button>
              </div>
            </div>
          )}

          <FilterBar
            expFilter={expFilter}
            techFilter={techFilter}
            sortBy={sortBy}
            availableTechs={availableTechs}
            activeQuery={activeQuery}
            onExpChange={setExpFilter}
            onTechChange={setTechFilter}
            onSortChange={setSortBy}
            onResetAll={handleResetAll}
          />

          {isLoading ? (
            <SkeletonGrid count={6} />
          ) : visiblePosts.length > 0 ? (
            <div className="jobs-grid">
              {visiblePosts.map((post, idx) => (
                <JobCard
                  key={`${post.profile}-${post.exp}-${idx}`}
                  post={post}
                  onSelect={setSelectedPost}
                  onTechClick={handleQuickSearch}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <SearchX size={28} />
              </div>
              <h3>No matching jobs found</h3>
              <p>
                {activeQuery
                  ? `No posts matched "${activeQuery}" with the current filters.`
                  : loadError
                  ? 'Start your Spring Boot server on port 8013 or switch to Demo Preview.'
                  : 'Be the first to post an opening to MongoDB.'}
              </p>
              <div className="empty-actions">
                {(activeQuery || expFilter !== 'all' || techFilter) && (
                  <button type="button" className="btn btn-ghost" onClick={handleResetAll}>
                    Clear Filters
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setSubmitError('');
                    setIsPostModalOpen(true);
                  }}
                >
                  <Plus size={16} />
                  <span>Post a Job</span>
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <Server size={14} />
            <span>
              Connected target: <code>{demoMode ? 'Demo Preview (In-Memory)' : apiBaseUrl}</code>
            </span>
          </div>
          <div className="footer-endpoints">
            <code>GET /allPosts</code>
            <code>GET /posts/&#123;text&#125;</code>
            <code>POST /addPost</code>
          </div>
        </div>
      </footer>

      <JobDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
        onSearchTech={handleQuickSearch}
      />

      <PostJobModal
        isOpen={isPostModalOpen}
        isSubmitting={isSubmitting}
        error={submitError}
        onClose={() => setIsPostModalOpen(false)}
        onSubmit={handleCreatePost}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
