import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, X } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { ComplaintCard } from '../../components/cards/ComplaintCard';
import { CivicCard } from '../../components/cards/CivicCard';
import { ComplaintDetailModal } from '../../components/common/ComplaintDetailModal';
import { ComplaintFilterOption, useCivicStore } from '../../hooks/useCivicStore';
import { formatTwoDigits, isComplaintActive } from '../../utils/formatters';

export type { ComplaintFilterOption };

const FILTER_OPTIONS: ComplaintFilterOption[] = [
  'All',
  'In Progress',
  'Under Review',
  'Submitted',
  'Resolved',
  'Rejected',
];

export function MyComplaintsScreen() {
  const {
    complaints,
    profile,
    t,
    rateComplaint,
    deleteComplaint,
    complaintsFilter,
    setComplaintsFilter,
    focusedComplaintId,
    setFocusedComplaintId,
  } = useCivicStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedComplaint = useMemo(
    () =>
      focusedComplaintId
        ? complaints.find((c) => c.id === focusedComplaintId) || null
        : null,
    [complaints, focusedComplaintId]
  );

  const counts = useMemo(() => {
    const map: Record<ComplaintFilterOption, number> = {
      All: complaints.length,
      Submitted: 0,
      'Under Review': 0,
      'In Progress': 0,
      Resolved: 0,
      Rejected: 0,
    };
    for (const c of complaints) {
      map[c.status] += 1;
    }
    return map;
  }, [complaints]);

  const resolvedCount = counts.Resolved;
  const activeCount = useMemo(
    () => complaints.filter((c) => isComplaintActive(c.status)).length,
    [complaints]
  );

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      const statusOk =
        complaintsFilter === 'All' || c.status === complaintsFilter;
      if (!statusOk) return false;
      if (!q) return true;
      return (
        c.referenceId.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });
  }, [complaints, complaintsFilter, searchQuery]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.heading}>{t.complaints.title}</Text>
          <Pressable
            onPress={() => {
              if (searchOpen) setSearchQuery('');
              setSearchOpen((prev) => !prev);
            }}
            accessibilityRole="button"
            accessibilityLabel="Search Complaints"
            style={({ pressed }) => [styles.searchBtn, pressed && styles.pressed]}
          >
            {searchOpen ? (
              <X size={18} color={COLORS.lightOnSurface} strokeWidth={2} />
            ) : (
              <Search size={18} color={COLORS.lightOnSurface} strokeWidth={2} />
            )}
          </Pressable>
        </View>

        {searchOpen ? (
          <View style={styles.searchBar}>
            <Search size={16} color={COLORS.lightOnSurfaceVariant} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t.complaints.searchPlaceholder}
              placeholderTextColor={COLORS.lightOutline}
              style={styles.searchInput}
              autoFocus
            />
          </View>
        ) : null}

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {FILTER_OPTIONS.map((filter) => {
            const active = complaintsFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => setComplaintsFilter(filter)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.filterChip,
                  active ? styles.filterChipActive : styles.filterChipInactive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active ? styles.filterTextActive : styles.filterTextInactive,
                  ]}
                >
                  {filter === 'All' ? t.status.all : t.status[filter]} ({counts[filter]})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Summary Metric Cards */}
        <View style={styles.metricsRow}>
          <CivicCard variant="iceBlue" style={styles.metricCard}>
            <Text style={styles.metricLabelIce}>{t.complaints.resolved}</Text>
            <Text style={styles.metricValueIce}>{formatTwoDigits(resolvedCount)}</Text>
            <Text style={styles.metricSubIce}>{t.complaints.successfullyClosed}</Text>
          </CivicCard>

          <CivicCard variant="dark" style={styles.metricCard}>
            <Text style={styles.metricLabelDark}>{t.complaints.active}</Text>
            <Text style={styles.metricValueDark}>{formatTwoDigits(activeCount)}</Text>
            <Text style={styles.metricSubDark}>{t.complaints.inQueue}</Text>
          </CivicCard>
        </View>

        {/* Complaint Cards List */}
        <View style={styles.listSection}>
          {filteredComplaints.length === 0 ? (
            <CivicCard style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                No complaints in &ldquo;{complaintsFilter}&rdquo;
              </Text>
              <Text style={styles.emptySub}>
                Try selecting another status filter or submit a new grievance from the
                center camera button.
              </Text>
            </CivicCard>
          ) : (
            filteredComplaints.map((complaint) => (
              <ComplaintCard
                key={complaint.id}
                complaint={complaint}
                highContrastBadges={profile.accessibility.highContrastBadges}
                onPress={() => setFocusedComplaintId(complaint.id)}
                onRatePress={() => setFocusedComplaintId(complaint.id)}
                onDeletePress={() => {
                  Alert.alert(
                    'Delete Complaint',
                    `Remove ${complaint.referenceId} from your complaints?`,
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => {
                          void deleteComplaint(complaint.id);
                        },
                      },
                    ]
                  );
                }}
              />
            ))
          )}
        </View>
      </ScrollView>

      <ComplaintDetailModal
        complaint={selectedComplaint}
        visible={Boolean(selectedComplaint)}
        onClose={() => setFocusedComplaintId(null)}
        onRate={rateComplaint}
        onDelete={deleteComplaint}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.lightSurface,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 116,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.xs,
  },
  heading: {
    ...TYPOGRAPHY.headlineLg,
    color: COLORS.lightOnSurface,
  },
  searchBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.inkBlack,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurface,
  },
  chipsRow: {
    gap: SPACING.xs + 2,
    paddingBottom: SPACING.xs,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADIUS.full,
  },
  filterChipActive: {
    backgroundColor: COLORS.iceBlue,
  },
  filterChipInactive: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
  },
  filterChipText: {
    ...TYPOGRAPHY.labelSm,
  },
  filterTextActive: {
    color: COLORS.onIceBlue,
  },
  filterTextInactive: {
    color: COLORS.lightOnSurface,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  metricCard: {
    flex: 1,
    gap: SPACING.xs,
  },
  metricLabelIce: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  metricValueIce: {
    ...TYPOGRAPHY.displayLgMobile,
    color: COLORS.onIceBlue,
  },
  metricSubIce: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.onIceBlue,
  },
  metricLabelDark: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.iceBlue,
  },
  metricValueDark: {
    ...TYPOGRAPHY.displayLgMobile,
    color: COLORS.onInkBlack,
  },
  metricSubDark: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.darkOnSurfaceVariant,
  },
  listSection: {
    gap: SPACING.sm + 2,
  },
  emptyCard: {
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.lg,
  },
  emptyTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  emptySub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});
