import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  addPost,
  fetchAllPosts,
  getDefaultApiBaseUrl,
  normalizePost,
  searchPosts,
} from './src/api/jobsApi';
import { SAMPLE_JOBS } from './src/data/sampleJobs';
import {
  extractUniqueTechs,
  filterAndSortPosts,
  getJobKey,
} from './src/utils/jobFilters';
import {
  loadSavedApiUrl,
  loadSavedJobs,
  saveApiUrl,
  saveSavedJobs,
} from './src/utils/storage';
import {
  ConnectionStatus,
  ExperienceFilter,
  JobPost,
  SortOption,
  TabKey,
} from './src/types/job';
import { COLORS } from './src/theme/tokens';
import { ExploreScreen } from './src/screens/ExploreScreen';
import { PostJobScreen } from './src/screens/PostJobScreen';
import { SavedScreen } from './src/screens/SavedScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { JobDetailModal } from './src/components/JobDetailModal';
import { ToastBanner } from './src/components/ToastBanner';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('explore');
  const [apiBaseUrl, setApiBaseUrl] = useState<string>(getDefaultApiBaseUrl);
  const [storageReady, setStorageReady] = useState(false);

  const [demoMode, setDemoMode] = useState(false);
  const [demoJobs, setDemoJobs] = useState<JobPost[]>(SAMPLE_JOBS);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('loading');

  const [posts, setPosts] = useState<JobPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [expFilter, setExpFilter] = useState<ExperienceFilter>('all');
  const [techFilter, setTechFilter] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('default');

  const [savedJobs, setSavedJobs] = useState<JobPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<JobPost | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error' | 'info';
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      setToast({ message, type });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setToast(null), 3600);
    },
    []
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [storedUrl, storedSaved] = await Promise.all([
        loadSavedApiUrl(),
        loadSavedJobs(),
      ]);
      if (!mounted) return;
      if (storedUrl) setApiBaseUrl(storedUrl);
      if (storedSaved.length > 0) setSavedJobs(storedSaved);
      setStorageReady(true);
    })();
    return () => {
      mounted = false;
      if (abortRef.current) abortRef.current.abort();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const runDemoSearch = useCallback(
    (query: string) => {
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
    async (
      query = '',
      targetUrl = apiBaseUrl,
      isDemo = demoMode,
      silentRefresh = false
    ) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      const trimmed = query.trim();
      if (silentRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError('');

      if (isDemo) {
        setPosts(runDemoSearch(trimmed));
        setActiveQuery(trimmed);
        setConnectionStatus('connected');
        setIsLoading(false);
        setIsRefreshing(false);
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
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setConnectionStatus('offline');
        setLoadError(
          err instanceof Error ? err.message : 'Could not reach Spring Boot backend.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [apiBaseUrl, demoMode, runDemoSearch]
  );

  useEffect(() => {
    if (!storageReady) return;
    loadJobs('', apiBaseUrl, demoMode);
  }, [storageReady, apiBaseUrl, demoMode, loadJobs]);

  const savedKeys = useMemo(
    () => new Set(savedJobs.map(getJobKey)),
    [savedJobs]
  );

  const handleToggleSave = useCallback(
    (post: JobPost) => {
      const key = getJobKey(post);
      setSavedJobs((prev) => {
        const exists = prev.some((item) => getJobKey(item) === key);
        const next = exists
          ? prev.filter((item) => getJobKey(item) !== key)
          : [post, ...prev];
        saveSavedJobs(next);
        showToast(
          exists ? 'Removed from Saved Jobs' : 'Saved job for offline review',
          'info'
        );
        return next;
      });
    },
    [showToast]
  );

  const handleClearSaved = useCallback(() => {
    setSavedJobs([]);
    saveSavedJobs([]);
    showToast('Cleared all saved jobs', 'info');
  }, [showToast]);

  const handleSubmitSearch = (override?: string) => {
    const query = (override ?? searchInput).trim();
    setTechFilter('');
    loadJobs(query);
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setTechFilter('');
    loadJobs('');
  };

  const handleQuickSearch = (term: string) => {
    setActiveTab('explore');
    if (activeQuery.toLowerCase() === term.toLowerCase()) {
      handleClearSearch();
      return;
    }
    setSearchInput(term);
    setTechFilter('');
    loadJobs(term);
  };

  const handleResetFilters = () => {
    setExpFilter('all');
    setTechFilter('');
    setSortBy('default');
    if (activeQuery) {
      setSearchInput('');
      loadJobs('');
    }
  };

  const handleSaveApiUrl = (nextUrl: string) => {
    saveApiUrl(nextUrl);
    setDemoMode(false);
    setApiBaseUrl(nextUrl);
    showToast(`Backend URL updated to ${nextUrl}`);
  };

  const handleToggleDemoMode = (enabled: boolean) => {
    setDemoMode(enabled);
    setLoadError('');
    showToast(
      enabled
        ? 'Demo Preview enabled with sample jobs'
        : `Switched to live backend (${apiBaseUrl})`,
      'info'
    );
  };

  const handleCreatePost = async (formPost: JobPost): Promise<boolean> => {
    setIsSubmitting(true);

    if (demoMode) {
      const normalized = normalizePost(formPost);
      setDemoJobs((prev) => [normalized, ...prev]);
      setPosts((prev) => [normalized, ...prev]);
      setSearchInput('');
      setActiveQuery('');
      setIsSubmitting(false);
      setActiveTab('explore');
      showToast('Post added successfully! (Demo Mode)');
      return true;
    }

    try {
      const result = await addPost(formPost, apiBaseUrl);
      setSearchInput('');
      setTechFilter('');
      setActiveTab('explore');
      showToast(result.message || 'Post added successfully!');
      await loadJobs('', apiBaseUrl, false);
      return true;
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'Failed to publish job post.',
        'error'
      );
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

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar style="dark" />

        <View style={styles.content}>
          {activeTab === 'explore' && (
            <ExploreScreen
              posts={posts}
              visiblePosts={visiblePosts}
              isLoading={isLoading}
              isRefreshing={isRefreshing}
              loadError={loadError}
              demoMode={demoMode}
              connectionStatus={connectionStatus}
              apiBaseUrl={apiBaseUrl}
              searchInput={searchInput}
              activeQuery={activeQuery}
              expFilter={expFilter}
              techFilter={techFilter}
              sortBy={sortBy}
              availableTechs={availableTechs}
              savedKeys={savedKeys}
              getJobKeyFn={getJobKey}
              onChangeSearchInput={setSearchInput}
              onSubmitSearch={handleSubmitSearch}
              onClearSearch={handleClearSearch}
              onQuickSearch={handleQuickSearch}
              onExpChange={setExpFilter}
              onTechChange={setTechFilter}
              onSortChange={setSortBy}
              onResetFilters={handleResetFilters}
              onRefresh={() => loadJobs(activeQuery, apiBaseUrl, demoMode, true)}
              onSelectPost={setSelectedPost}
              onToggleSave={handleToggleSave}
              onEnableDemoMode={() => handleToggleDemoMode(true)}
              onDisableDemoMode={() => handleToggleDemoMode(false)}
              onOpenSettings={() => setActiveTab('settings')}
              onOpenPostTab={() => setActiveTab('post')}
            />
          )}

          {activeTab === 'post' && (
            <PostJobScreen
              demoMode={demoMode}
              isSubmitting={isSubmitting}
              onSubmitPost={handleCreatePost}
            />
          )}

          {activeTab === 'saved' && (
            <SavedScreen
              savedJobs={savedJobs}
              getJobKeyFn={getJobKey}
              onSelectPost={setSelectedPost}
              onToggleSave={handleToggleSave}
              onPressTech={handleQuickSearch}
              onClearAll={handleClearSaved}
              onGoExplore={() => setActiveTab('explore')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsScreen
              apiBaseUrl={apiBaseUrl}
              demoMode={demoMode}
              onSaveApiUrl={handleSaveApiUrl}
              onToggleDemoMode={handleToggleDemoMode}
            />
          )}
        </View>

        <SafeAreaView edges={['bottom']} style={styles.tabBarSafe}>
          <View style={styles.tabBar}>
            <TabButton
              icon={activeTab === 'explore' ? 'briefcase' : 'briefcase-outline'}
              label="Explore"
              active={activeTab === 'explore'}
              onPress={() => setActiveTab('explore')}
            />
            <TabButton
              icon={activeTab === 'post' ? 'add-circle' : 'add-circle-outline'}
              label="Post Job"
              active={activeTab === 'post'}
              onPress={() => setActiveTab('post')}
            />
            <TabButton
              icon={activeTab === 'saved' ? 'bookmark' : 'bookmark-outline'}
              label="Saved"
              badge={savedJobs.length > 0 ? savedJobs.length : undefined}
              active={activeTab === 'saved'}
              onPress={() => setActiveTab('saved')}
            />
            <TabButton
              icon={activeTab === 'settings' ? 'settings' : 'settings-outline'}
              label="Settings"
              active={activeTab === 'settings'}
              onPress={() => setActiveTab('settings')}
            />
          </View>
        </SafeAreaView>

        <JobDetailModal
          post={selectedPost}
          isSaved={selectedPost ? savedKeys.has(getJobKey(selectedPost)) : false}
          onClose={() => setSelectedPost(null)}
          onToggleSave={handleToggleSave}
          onSearchTech={handleQuickSearch}
        />

        {toast && (
          <ToastBanner
            message={toast.message}
            type={toast.type}
            onDismiss={() => setToast(null)}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TabButton({
  icon,
  label,
  active,
  badge,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active: boolean;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.tabBtn}
      activeOpacity={0.75}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
    >
      <View style={styles.tabIconWrap}>
        <Ionicons
          name={icon}
          size={22}
          color={active ? COLORS.primary : COLORS.textMuted}
        />
        {badge !== undefined && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    flex: 1,
  },
  tabBarSafe: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tabBar: {
    flexDirection: 'row',
    height: 60,
    backgroundColor: COLORS.surface,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabIconWrap: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.white,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
