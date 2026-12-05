import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import {
  ConnectionStatus,
  ExperienceFilter,
  JobPost,
  SortOption,
} from '../types/job';
import { FilterStrip } from '../components/FilterStrip';
import { JobCard } from '../components/JobCard';

const QUICK_SEARCHES = ['Java', 'Spring Boot', 'MongoDB', 'React', 'Docker', 'Python'];

interface ExploreScreenProps {
  posts: JobPost[];
  visiblePosts: JobPost[];
  isLoading: boolean;
  isRefreshing: boolean;
  loadError: string;
  demoMode: boolean;
  connectionStatus: ConnectionStatus;
  apiBaseUrl: string;
  searchInput: string;
  activeQuery: string;
  expFilter: ExperienceFilter;
  techFilter: string;
  sortBy: SortOption;
  availableTechs: { name: string; count: number }[];
  savedKeys: Set<string>;
  getJobKeyFn: (post: JobPost) => string;
  onChangeSearchInput: (text: string) => void;
  onSubmitSearch: (query?: string) => void;
  onClearSearch: () => void;
  onQuickSearch: (term: string) => void;
  onExpChange: (next: ExperienceFilter) => void;
  onTechChange: (next: string) => void;
  onSortChange: (next: SortOption) => void;
  onResetFilters: () => void;
  onRefresh: () => void;
  onSelectPost: (post: JobPost) => void;
  onToggleSave: (post: JobPost) => void;
  onEnableDemoMode: () => void;
  onDisableDemoMode: () => void;
  onOpenSettings: () => void;
  onOpenPostTab: () => void;
}

export function ExploreScreen({
  visiblePosts,
  isLoading,
  isRefreshing,
  loadError,
  demoMode,
  connectionStatus,
  apiBaseUrl,
  searchInput,
  activeQuery,
  expFilter,
  techFilter,
  sortBy,
  availableTechs,
  savedKeys,
  getJobKeyFn,
  onChangeSearchInput,
  onSubmitSearch,
  onClearSearch,
  onQuickSearch,
  onExpChange,
  onTechChange,
  onSortChange,
  onResetFilters,
  onRefresh,
  onSelectPost,
  onToggleSave,
  onEnableDemoMode,
  onDisableDemoMode,
  onOpenSettings,
  onOpenPostTab,
}: ExploreScreenProps) {
  const hasActiveFilters =
    Boolean(activeQuery) || expFilter !== 'all' || Boolean(techFilter) || sortBy !== 'default';

  const statusMeta = demoMode
    ? { label: 'Demo', color: COLORS.amber, bg: COLORS.amberSoft }
    : connectionStatus === 'connected'
    ? { label: 'Live API', color: COLORS.emerald, bg: COLORS.emeraldSoft }
    : connectionStatus === 'loading'
    ? { label: 'Connecting', color: COLORS.primary, bg: COLORS.primarySoft }
    : { label: 'Offline', color: COLORS.danger, bg: COLORS.dangerSoft };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.brandRow}>
        <View>
          <Text style={styles.brandTitle}>Job Portal</Text>
          <Text style={styles.brandSubtitle}>
            {visiblePosts.length} {visiblePosts.length === 1 ? 'opening' : 'openings'}
            {activeQuery ? ` for "${activeQuery}"` : ''}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onOpenSettings}
          style={[styles.statusPill, { backgroundColor: statusMeta.bg }]}
          activeOpacity={0.8}
        >
          <View style={[styles.statusDot, { backgroundColor: statusMeta.color }]} />
          <Text style={[styles.statusText, { color: statusMeta.color }]}>
            {statusMeta.label}
          </Text>
          <Ionicons name="settings-outline" size={14} color={statusMeta.color} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={COLORS.textMuted} />
        <TextInput
          value={searchInput}
          onChangeText={onChangeSearchInput}
          onSubmitEditing={() => onSubmitSearch()}
          placeholder="Search role, skill, or description..."
          placeholderTextColor={COLORS.textMuted}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.searchInput}
        />
        {searchInput.length > 0 && (
          <TouchableOpacity
            onPress={onClearSearch}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => onSubmitSearch()}
          style={styles.searchBtn}
          activeOpacity={0.85}
        >
          <Text style={styles.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Quick Search Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickRow}
      >
        {QUICK_SEARCHES.map((term) => {
          const active = activeQuery.toLowerCase() === term.toLowerCase();
          return (
            <TouchableOpacity
              key={term}
              onPress={() => onQuickSearch(term)}
              style={[styles.quickPill, active && styles.quickPillActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.quickPillText, active && styles.quickPillTextActive]}>
                {term}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Demo or Offline Banner */}
      {demoMode && (
        <View style={styles.demoBanner}>
          <View style={styles.bannerTextWrap}>
            <Ionicons name="sparkles" size={16} color={COLORS.amber} />
            <Text style={styles.demoBannerText}>
              Demo Preview active. Connect to {apiBaseUrl} anytime.
            </Text>
          </View>
          <TouchableOpacity onPress={onDisableDemoMode} style={styles.bannerBtn}>
            <Text style={styles.bannerBtnText}>Use Live</Text>
          </TouchableOpacity>
        </View>
      )}

      {!demoMode && Boolean(loadError) && (
        <View style={styles.errorBanner}>
          <View style={styles.errorTop}>
            <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
            <Text style={styles.errorTitle}>Backend Unreachable</Text>
          </View>
          <Text style={styles.errorDetail}>{loadError}</Text>
          <View style={styles.errorActions}>
            <TouchableOpacity onPress={onRefresh} style={styles.errorGhostBtn}>
              <Ionicons name="refresh" size={14} color={COLORS.text} />
              <Text style={styles.errorGhostText}>Retry</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onOpenSettings} style={styles.errorGhostBtn}>
              <Ionicons name="server-outline" size={14} color={COLORS.text} />
              <Text style={styles.errorGhostText}>Backend URL</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onEnableDemoMode} style={styles.errorPrimaryBtn}>
              <Ionicons name="sparkles" size={14} color={COLORS.white} />
              <Text style={styles.errorPrimaryText}>Demo Mode</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <FilterStrip
        expFilter={expFilter}
        techFilter={techFilter}
        sortBy={sortBy}
        availableTechs={availableTechs}
        onExpChange={onExpChange}
        onTechChange={onTechChange}
        onSortChange={onSortChange}
        onReset={onResetFilters}
        hasActiveFilters={hasActiveFilters}
      />
    </View>
  );

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Fetching jobs from Spring Boot...</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconWrap}>
          <Ionicons name="search-outline" size={28} color={COLORS.primary} />
        </View>
        <Text style={styles.emptyTitle}>No matching jobs found</Text>
        <Text style={styles.emptySubtitle}>
          {activeQuery
            ? `No posts matched "${activeQuery}" with the active filters.`
            : loadError
            ? 'Start your Spring Boot server on port 8013, check Backend URL in Settings, or switch to Demo Mode.'
            : 'Be the first to publish a job opening to MongoDB.'}
        </Text>
        <View style={styles.emptyActions}>
          {hasActiveFilters && (
            <TouchableOpacity onPress={onResetFilters} style={styles.emptySecondaryBtn}>
              <Text style={styles.emptySecondaryText}>Clear Filters</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onOpenPostTab} style={styles.emptyPrimaryBtn}>
            <Ionicons name="add" size={18} color={COLORS.white} />
            <Text style={styles.emptyPrimaryText}>Post a Job</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={isLoading ? [] : visiblePosts}
      keyExtractor={(item, index) => `${getJobKeyFn(item)}-${index}`}
      renderItem={({ item }) => (
        <View style={styles.cardWrapper}>
          <JobCard
            post={item}
            isSaved={savedKeys.has(getJobKeyFn(item))}
            onPress={() => onSelectPost(item)}
            onToggleSave={() => onToggleSave(item)}
            onPressTech={onQuickSearch}
          />
        </View>
      )}
      ListHeaderComponent={renderHeader}
      ListEmptyComponent={renderEmpty}
      contentContainerStyle={styles.listContent}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          tintColor={COLORS.primary}
          colors={[COLORS.primary]}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 24,
  },
  headerContainer: {
    paddingTop: 8,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.4,
  },
  brandSubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingLeft: 12,
    paddingRight: 6,
    minHeight: 48,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 10,
  },
  searchBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.md,
  },
  searchBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  quickRow: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  quickPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceMuted,
  },
  quickPillActive: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  quickPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  quickPillTextActive: {
    color: COLORS.primary,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.amberSoft,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  bannerTextWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  demoBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
  bannerBtn: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
  },
  bannerBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  errorBanner: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.danger,
  },
  errorDetail: {
    fontSize: 13,
    color: '#991B1B',
    lineHeight: 18,
    marginBottom: 10,
  },
  errorActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  errorGhostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorGhostText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  errorPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.sm,
  },
  errorPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  cardWrapper: {
    paddingHorizontal: 16,
  },
  loadingWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 52,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  emptyCard: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 28,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  emptyActions: {
    flexDirection: 'row',
    gap: 10,
  },
  emptySecondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptySecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptyPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
  },
  emptyPrimaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
