import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';

interface ScreenHeaderProps {
  title?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  leftSlot?: React.ReactNode;
}

export function ScreenHeader({ title, onBack, rightSlot, leftSlot }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.sideLeft}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color={COLORS.lightOnSurface} strokeWidth={2} />
          </Pressable>
        ) : (
          leftSlot ?? <View style={styles.spacer} />
        )}
      </View>

      {title ? (
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      ) : (
        <View />
      )}

      <View style={styles.sideRight}>{rightSlot ?? <View style={styles.spacer} />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.xs,
    minHeight: 44,
  },
  sideLeft: {
    minWidth: 40,
    alignItems: 'flex-start',
  },
  sideRight: {
    minWidth: 40,
    alignItems: 'flex-end',
  },
  spacer: {
    width: 40,
    height: 40,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: SPACING.sm,
  },
  pressed: {
    opacity: 0.78,
  },
});
