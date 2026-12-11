import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  Trash2,
  UserCheck,
} from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { Complaint } from '../../types/civic';
import { CivicModal } from './CivicModal';
import { StatusBadge } from './StatusBadge';
import { CivicButton } from '../buttons/CivicButton';

interface ComplaintDetailModalProps {
  complaint: Complaint | null;
  visible: boolean;
  onClose: () => void;
  onRate?: (complaintId: string, rating: number) => Promise<void>;
  onDelete?: (complaintId: string) => Promise<void>;
}

export function ComplaintDetailModal({
  complaint,
  visible,
  onClose,
  onRate,
  onDelete,
}: ComplaintDetailModalProps) {
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [savingRating, setSavingRating] = useState(false);

  if (!complaint) return null;

  const handleSaveRating = async () => {
    if (!onRate) return;
    setSavingRating(true);
    try {
      await onRate(complaint.id, selectedStars);
    } finally {
      setSavingRating(false);
    }
  };

  return (
    <CivicModal
      visible={visible}
      onClose={onClose}
      title={complaint.title}
      subtitle={`${complaint.referenceId} • ${complaint.submittedDate}`}
    >
      <View style={styles.badgeRow}>
        <StatusBadge status={complaint.status} />
        <View style={styles.categoryPill}>
          <Text style={styles.categoryText}>{complaint.category}</Text>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.sectionLabel}>AI & Citizen Summary</Text>
        <Text style={styles.descriptionText}>{complaint.description}</Text>
        {complaint.aiSummary ? (
          <Text style={styles.aiNote}>{complaint.aiSummary}</Text>
        ) : null}
      </View>

      <View style={styles.metaGrid}>
        <View style={styles.metaBox}>
          <View style={styles.metaIconRow}>
            <Building2 size={15} color={COLORS.onIceBlue} />
            <Text style={styles.metaLabel}>Department</Text>
          </View>
          <Text style={styles.metaValue}>{complaint.department}</Text>
        </View>

        <View style={styles.metaBoxWhite}>
          <View style={styles.metaIconRow}>
            <MapPin size={15} color={COLORS.lightOnSurface} />
            <Text style={styles.metaLabelMuted}>Location</Text>
          </View>
          <Text style={styles.metaValue}>{complaint.location}</Text>
        </View>
      </View>

      {complaint.assignedOfficer ? (
        <View style={styles.officerStrip}>
          <UserCheck size={16} color={COLORS.lightSecondary} />
          <Text style={styles.officerText}>
            Assigned: {complaint.assignedOfficer}
            {complaint.eta ? ` • ${complaint.eta}` : ''}
          </Text>
        </View>
      ) : null}

      {complaint.photos.length > 0 ? (
        <View style={styles.photosSection}>
          <Text style={styles.sectionLabel}>Attached Evidence</Text>
          <View style={styles.photoRow}>
            {complaint.photos.map((uri, idx) => (
              <Image
                key={`${uri}-${idx}`}
                source={{ uri }}
                style={styles.photoThumb}
              />
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.timelineSection}>
        <Text style={styles.sectionLabel}>Progress Timeline</Text>
        {complaint.timeline.map((event, idx) => {
          const isLast = idx === complaint.timeline.length - 1;
          return (
            <View key={event.id} style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={[styles.timelineDot, isLast && styles.timelineDotActive]}>
                  {event.status === 'Resolved' ? (
                    <CheckCircle2 size={12} color={COLORS.onIceBlue} />
                  ) : (
                    <Clock size={12} color={isLast ? COLORS.onIceBlue : COLORS.lightOnSurfaceVariant} />
                  )}
                </View>
                {!isLast ? <View style={styles.timelineLine} /> : null}
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHead}>
                  <Text style={styles.timelineTitle}>{event.title}</Text>
                  <Text style={styles.timelineTime}>{event.timestamp}</Text>
                </View>
                <Text style={styles.timelineDesc}>{event.description}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {complaint.status === 'Resolved' && onRate ? (
        <View style={styles.ratingBox}>
          <Text style={styles.sectionLabel}>
            {complaint.rating ? 'Your Resolution Rating' : 'Rate Resolution Quality'}
          </Text>
          {complaint.rating ? (
            <Text style={styles.ratedNote}>
              Thank you for rating this resolution {complaint.rating}/5 stars.
            </Text>
          ) : (
            <>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable
                    key={star}
                    onPress={() => setSelectedStars(star)}
                    hitSlop={6}
                  >
                    <Star
                      size={24}
                      color={COLORS.inkBlack}
                      fill={star <= selectedStars ? COLORS.iceBlue : 'transparent'}
                    />
                  </Pressable>
                ))}
              </View>
              <CivicButton
                label="Submit Rating"
                compact
                loading={savingRating}
                onPress={handleSaveRating}
              />
            </>
          )}
        </View>
      ) : null}

      {onDelete ? (
        <CivicButton
          label="Delete Complaint"
          variant="dangerOutline"
          compact
          leftIcon={<Trash2 size={16} color={COLORS.lightError} />}
          onPress={() => {
            Alert.alert(
              'Delete Complaint',
              `Remove ${complaint.referenceId} from your complaints?`,
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: async () => {
                    await onDelete(complaint.id);
                    onClose();
                  },
                },
              ]
            );
          }}
        />
      ) : null}
    </CivicModal>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  categoryPill: {
    backgroundColor: COLORS.lightSurfaceContainerLow,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  categoryText: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  summaryCard: {
    backgroundColor: COLORS.lightSurfaceContainerLow,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  sectionLabel: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  descriptionText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurface,
  },
  aiNote: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightSecondary,
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  metaBox: {
    flex: 1,
    backgroundColor: COLORS.iceBlue,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 4,
  },
  metaBoxWhite: {
    flex: 1,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 4,
  },
  metaIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaLabel: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  metaLabelMuted: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  metaValue: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  wardMono: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  officerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.lightSecondaryContainer,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  officerText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSecondaryContainer,
    flex: 1,
  },
  photosSection: {
    gap: SPACING.xs,
  },
  photoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  photoThumb: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
  },
  timelineSection: {
    gap: SPACING.sm,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  timelineRail: {
    alignItems: 'center',
    width: 24,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotActive: {
    backgroundColor: COLORS.iceBlue,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 16,
    backgroundColor: COLORS.lightOutlineVariant,
    marginVertical: 2,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: SPACING.sm,
  },
  timelineHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  timelineTitle: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
    flex: 1,
  },
  timelineTime: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
    fontSize: 11,
  },
  timelineDesc: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
    marginTop: 2,
  },
  ratingBox: {
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  starsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  ratedNote: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.success,
  },
});
