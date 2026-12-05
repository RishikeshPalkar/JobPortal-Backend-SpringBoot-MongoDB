import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';
import { ExperienceFilter, SortOption } from '../types/job';
import { EXP_FILTERS, SORT_OPTIONS } from '../utils/jobFilters';

interface FilterStripProps {
  expFilter: ExperienceFilter;
  techFilter: string;
  sortBy: SortOption;
  availableTechs: { name: string; count: number }[];
  onExpChange: (next: ExperienceFilter) => void;
  onTechChange: (next: string) => void;
  onSortChange: (next: SortOption) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export function FilterStrip({
  expFilter,
  techFilter,
  sortBy,
  availableTechs,
  onExpChange,
  onTechChange,
  onSortChange,
  onReset,
  hasActiveFilters,
}: FilterStripProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollRow}
      >
        {EXP_FILTERS.map((item) => {
          const active = expFilter === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => onExpChange(item.key)}
              style={[styles.chip, active && styles.chipActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}

        <View style={styles.divider} />

        {SORT_OPTIONS.map((opt) => {
          const active = sortBy === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => onSortChange(opt.key)}
              style={[styles.chip, styles.sortChip, active && styles.chipActive]}
              activeOpacity={0.8}
            >
              <Ionicons
                name="swap-vertical-outline"
                size={13}
                color={active ? COLORS.white : COLORS.textMuted}
              />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {availableTechs.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollRow}
        >
          {availableTechs.map(({ name, count }) => {
            const active = techFilter.toLowerCase() === name.toLowerCase();
            return (
              <TouchableOpacity
                key={name}
                onPress={() => onTechChange(active ? '' : name)}
                style={[styles.techFilterChip, active && styles.techFilterChipActive]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.techFilterText,
                    active && styles.techFilterTextActive,
                  ]}
                >
                  {name} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}

          {hasActiveFilters && (
            <TouchableOpacity
              onPress={onReset}
              style={styles.resetChip}
              activeOpacity={0.8}
            >
              <Ionicons name="close-circle" size={14} color={COLORS.danger} />
              <Text style={styles.resetText}>Clear</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    marginBottom: 10,
  },
  scrollRow: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortChip: {
    backgroundColor: COLORS.surfaceMuted,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: COLORS.border,
    marginHorizontal: 2,
  },
  techFilterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  techFilterChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  techFilterText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  techFilterTextActive: {
    color: COLORS.primary,
  },
  resetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.dangerSoft,
  },
  resetText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
});
