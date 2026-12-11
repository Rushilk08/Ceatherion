import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronRight, Trash2 } from 'lucide-react-native';
import { CARD_SHADOW, COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { useCivicStore } from '../../hooks/useCivicStore';
import { Complaint } from '../../types/civic';
import { StatusBadge } from '../common/StatusBadge';

interface ComplaintCardProps {
  complaint: Complaint;
  onPress: () => void;
  onRatePress?: () => void;
  onDeletePress?: () => void;
  highContrastBadges?: boolean;
}

export function ComplaintCard({
  complaint,
  onPress,
  onRatePress,
  onDeletePress,
  highContrastBadges = false,
}: ComplaintCardProps) {
  const { t } = useCivicStore();
  const isInProgress = complaint.status === 'In Progress';
  const isResolved = complaint.status === 'Resolved';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${complaint.title}, ${complaint.status}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <View style={styles.headerMeta}>
          <Text style={styles.refLine}>
            {complaint.referenceId} • {complaint.submittedDate}
          </Text>
          <Text style={styles.title} numberOfLines={2}>
            {complaint.title}
          </Text>
        </View>
        <StatusBadge status={complaint.status} highContrast={highContrastBadges} />
      </View>

      <Text style={styles.subLine} numberOfLines={2}>
        {complaint.department}
        {complaint.assignedOfficer ? ` • ${complaint.assignedOfficer}` : ''}
      </Text>

      <View style={styles.footerRow}>
        {isResolved && onRatePress && !complaint.rating ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onRatePress();
            }}
            hitSlop={8}
          >
            <Text style={styles.rateAction}>{t.complaints.rateResolution}</Text>
          </Pressable>
        ) : isResolved && complaint.rating ? (
          <Text style={styles.ratedMeta}>Rated {complaint.rating}/5 ★</Text>
        ) : (
          <Text style={isInProgress ? styles.etaText : styles.wardText}>
            {complaint.eta || complaint.ward}
          </Text>
        )}

        <View style={styles.footerRight}>
          {onDeletePress ? (
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                onDeletePress();
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${complaint.referenceId}`}
              style={styles.deleteBtn}
            >
              <Trash2 size={15} color={COLORS.lightError} />
            </Pressable>
          ) : null}
          <View style={styles.detailActionRow}>
            <Text style={styles.detailAction}>
              {isInProgress ? t.complaints.trackTimeline : t.complaints.viewDetails}
            </Text>
            <ChevronRight size={15} color={COLORS.lightOnSurface} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    gap: SPACING.sm,
    ...CARD_SHADOW,
  },
  pressed: {
    opacity: 0.9,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  headerMeta: {
    flex: 1,
  },
  refLine: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  title: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
    marginTop: SPACING.xs,
  },
  subLine: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.xs,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightOutlineVariant,
  },
  etaText: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightSecondary,
  },
  wardText: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  rateAction: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightSecondary,
  },
  ratedMeta: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.success,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  deleteBtn: {
    padding: 4,
  },
  detailActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  detailAction: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
});
