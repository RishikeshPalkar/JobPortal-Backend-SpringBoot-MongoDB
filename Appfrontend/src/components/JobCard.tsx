import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import { JobPost } from '../types/job';
import { formatExperience, getExperienceTier } from '../utils/jobFilters';

interface JobCardProps {
  post: JobPost;
  isSaved: boolean;
  onPress: () => void;
  onToggleSave: () => void;
  onPressTech: (tech: string) => void;
}

export function JobCard({
  post,
  isSaved,
  onPress,
  onToggleSave,
  onPressTech,
}: JobCardProps) {
  const tier = getExperienceTier(post.exp);

  const badgeColors =
    tier.tone === 'emerald'
      ? { bg: COLORS.emeraldSoft, fg: COLORS.emerald }
      : tier.tone === 'amber'
      ? { bg: COLORS.amberSoft, fg: COLORS.amber }
      : { bg: COLORS.indigoSoft, fg: COLORS.indigo };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`View details for ${post.profile}`}
    >
      <View style={styles.topRow}>
        <View style={[styles.expBadge, { backgroundColor: badgeColors.bg }]}>
          <Ionicons name="time-outline" size={13} color={badgeColors.fg} />
          <Text style={[styles.expText, { color: badgeColors.fg }]}>
            {formatExperience(post.exp)}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onToggleSave}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.bookmarkBtn}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Remove bookmark' : 'Bookmark job'}
        >
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isSaved ? COLORS.primary : COLORS.textMuted}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {post.profile}
      </Text>

      <Text style={styles.desc} numberOfLines={3}>
        {post.desc || 'No description provided for this opening.'}
      </Text>

      {post.techs.length > 0 && (
        <View style={styles.techRow}>
          {post.techs.slice(0, 6).map((tech) => (
            <TouchableOpacity
              key={tech}
              onPress={() => onPressTech(tech)}
              style={styles.techChip}
              activeOpacity={0.75}
            >
              <Text style={styles.techText}>{tech}</Text>
            </TouchableOpacity>
          ))}
          {post.techs.length > 6 && (
            <View style={styles.moreChip}>
              <Text style={styles.moreText}>+{post.techs.length - 6}</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  expBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  expText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bookmarkBtn: {
    padding: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    lineHeight: 22,
  },
  desc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  techRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  techChip: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.sm,
  },
  techText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  moreChip: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADII.sm,
  },
  moreText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
});
