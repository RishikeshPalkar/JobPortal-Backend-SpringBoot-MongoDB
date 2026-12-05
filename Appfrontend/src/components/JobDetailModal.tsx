import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import { JobPost } from '../types/job';
import { formatExperience, getExperienceTier } from '../utils/jobFilters';

interface JobDetailModalProps {
  post: JobPost | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (post: JobPost) => void;
  onSearchTech: (tech: string) => void;
}

export function JobDetailModal({
  post,
  isSaved,
  onClose,
  onToggleSave,
  onSearchTech,
}: JobDetailModalProps) {
  if (!post) return null;

  const tier = getExperienceTier(post.exp);
  const badgeColors =
    tier.tone === 'emerald'
      ? { bg: COLORS.emeraldSoft, fg: COLORS.emerald }
      : tier.tone === 'amber'
      ? { bg: COLORS.amberSoft, fg: COLORS.amber }
      : { bg: COLORS.indigoSoft, fg: COLORS.indigo };

  const handleShare = async () => {
    const summary = `${post.profile} (${formatExperience(post.exp)})\nTech Stack: ${
      post.techs.join(', ') || 'N/A'
    }\n\n${post.desc}`;
    try {
      await Share.share({
        title: post.profile,
        message: summary,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <Modal
      visible={Boolean(post)}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.badgesRow}>
              <View style={[styles.expBadge, { backgroundColor: badgeColors.bg }]}>
                <Ionicons name="time-outline" size={14} color={badgeColors.fg} />
                <Text style={[styles.expText, { color: badgeColors.fg }]}>
                  {formatExperience(post.exp)}
                </Text>
              </View>
              <View style={styles.tierBadge}>
                <Text style={styles.tierText}>{tier.label}</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close job details"
            >
              <Ionicons name="close" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.roleHeader}>
              <View style={styles.roleIcon}>
                <Ionicons name="briefcase-outline" size={22} color={COLORS.primary} />
              </View>
              <Text style={styles.roleTitle}>{post.profile}</Text>
            </View>

            <Text style={styles.sectionLabel}>ROLE DESCRIPTION</Text>
            <Text style={styles.description}>
              {post.desc || 'No description was provided for this role.'}
            </Text>

            <Text style={styles.sectionLabel}>
              TECH STACK & SKILLS ({post.techs.length})
            </Text>
            {post.techs.length > 0 ? (
              <View style={styles.techGrid}>
                {post.techs.map((tech) => (
                  <TouchableOpacity
                    key={tech}
                    onPress={() => {
                      onSearchTech(tech);
                      onClose();
                    }}
                    style={styles.techPill}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="search" size={13} color={COLORS.primary} />
                    <Text style={styles.techPillText}>{tech}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyTech}>No specific technologies listed.</Text>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              onPress={() => onToggleSave(post)}
              style={styles.secondaryBtn}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={isSaved ? COLORS.primary : COLORS.text}
              />
              <Text style={styles.secondaryBtnText}>
                {isSaved ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              style={styles.secondaryBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="share-outline" size={18} color={COLORS.text} />
              <Text style={styles.secondaryBtnText}>Share</Text>
            </TouchableOpacity>

            {post.techs[0] && (
              <TouchableOpacity
                onPress={() => {
                  onSearchTech(post.techs[0]);
                  onClose();
                }}
                style={styles.primaryBtn}
                activeOpacity={0.85}
              >
                <Ionicons name="search" size={16} color={COLORS.white} />
                <Text style={styles.primaryBtnText} numberOfLines={1}>
                  Similar ({post.techs[0]})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
    paddingBottom: 24,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    marginTop: 10,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  expBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  expText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tierBadge: {
    backgroundColor: COLORS.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  tierText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 20,
  },
  bodyContent: {
    paddingTop: 18,
    paddingBottom: 20,
  },
  roleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  roleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 26,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: COLORS.textMuted,
    marginBottom: 8,
    marginTop: 6,
  },
  description: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 23,
    marginBottom: 18,
  },
  techGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  techPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.md,
  },
  techPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  emptyTech: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 46,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 46,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
});
