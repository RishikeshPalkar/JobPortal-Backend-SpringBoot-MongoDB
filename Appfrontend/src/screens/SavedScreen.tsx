import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import { JobPost } from '../types/job';
import { JobCard } from '../components/JobCard';

interface SavedScreenProps {
  savedJobs: JobPost[];
  getJobKeyFn: (post: JobPost) => string;
  onSelectPost: (post: JobPost) => void;
  onToggleSave: (post: JobPost) => void;
  onPressTech: (tech: string) => void;
  onClearAll: () => void;
  onGoExplore: () => void;
}

export function SavedScreen({
  savedJobs,
  getJobKeyFn,
  onSelectPost,
  onToggleSave,
  onPressTech,
  onClearAll,
  onGoExplore,
}: SavedScreenProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.heading}>Saved Jobs</Text>
          <Text style={styles.subheading}>
            {savedJobs.length} bookmarked {savedJobs.length === 1 ? 'role' : 'roles'}
          </Text>
        </View>
        {savedJobs.length > 0 && (
          <TouchableOpacity onPress={onClearAll} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={savedJobs}
        keyExtractor={(item, idx) => `${getJobKeyFn(item)}-${idx}`}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <JobCard
            post={item}
            isSaved
            onPress={() => onSelectPost(item)}
            onToggleSave={() => onToggleSave(item)}
            onPressTech={onPressTech}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <View style={styles.iconCircle}>
              <Ionicons name="bookmark-outline" size={28} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No saved jobs yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the bookmark icon on any job card to save it here for quick offline review.
            </Text>
            <TouchableOpacity onPress={onGoExplore} style={styles.exploreBtn}>
              <Text style={styles.exploreBtnText}>Browse Jobs</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },
  subheading: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.dangerSoft,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  emptyCard: {
    marginTop: 16,
    padding: 28,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  iconCircle: {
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
  exploreBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADII.md,
  },
  exploreBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
