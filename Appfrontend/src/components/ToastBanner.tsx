import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII } from '../theme/tokens';

interface ToastBannerProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onDismiss: () => void;
}

export function ToastBanner({ message, type, onDismiss }: ToastBannerProps) {
  const palette =
    type === 'error'
      ? { bg: COLORS.danger, icon: 'alert-circle' as const }
      : type === 'info'
      ? { bg: COLORS.text, icon: 'information-circle' as const }
      : { bg: COLORS.emerald, icon: 'checkmark-circle' as const };

  return (
    <View style={[styles.container, { backgroundColor: palette.bg }]}>
      <Ionicons name={palette.icon} size={18} color={COLORS.white} />
      <Text style={styles.text} numberOfLines={2}>
        {message}
      </Text>
      <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="close" size={18} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 84,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADII.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 100,
  },
  text: {
    flex: 1,
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
  },
});
