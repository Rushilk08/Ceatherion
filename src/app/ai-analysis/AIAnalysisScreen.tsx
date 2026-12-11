import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Info,
  Sparkles,
} from 'lucide-react-native';
import { CATEGORY_DEPARTMENT_MAP, GRIEVANCE_CATEGORIES } from '../../constants/mockData';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { CivicCard } from '../../components/cards/CivicCard';
import { CivicModal } from '../../components/common/CivicModal';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { useCivicStore } from '../../hooks/useCivicStore';
import { aiAnalysisService } from '../../services/aiAnalysisService';
import { AIAnalysisResult, Complaint, ComplaintCategory } from '../../types/civic';

interface AIAnalysisScreenProps {
  onBack: () => void;
  onSubmitComplete: (complaint: Complaint) => void;
}

export function AIAnalysisScreen({
  onBack,
  onSubmitComplete,
}: AIAnalysisScreenProps) {
  const { draft, setDraft, complaints, submitComplaintFromAnalysis, t } = useCivicStore();
  const [analyzing, setAnalyzing] = useState(true);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ComplaintCategory>(
    draft.category
  );
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);
  const initialDraftRef = useRef(draft);
  const initialComplaintsRef = useRef(complaints);

  useEffect(() => {
    let active = true;
    aiAnalysisService
      .analyzeGrievance(initialDraftRef.current, initialComplaintsRef.current)
      .then((res) => {
        if (!active) return;
        setAnalysis(res);
        setSelectedCategory(res.suggestedCategory);
      })
      .finally(() => {
        if (active) setAnalyzing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const deptMeta = CATEGORY_DEPARTMENT_MAP[selectedCategory];

  const handleConfirmSubmit = async () => {
    if (!analysis) return;
    setSubmitting(true);
    try {
      const updatedAnalysis: AIAnalysisResult = {
        ...analysis,
        suggestedCategory: selectedCategory,
        suggestedDepartment: deptMeta.department,
        departmentReasoning: deptMeta.reasoning,
        routingUnit: deptMeta.unit,
      };
      const created = await submitComplaintFromAnalysis(
        updatedAnalysis,
        selectedCategory
      );
      setSubmittedComplaint(created);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar */}
          <ScreenHeader
            title={t.ai.title}
            onBack={onBack}
            rightSlot={
              <View style={styles.sparkleCircle}>
                <Sparkles size={18} color={COLORS.onIceBlue} strokeWidth={2} />
              </View>
            }
          />

          {analyzing || !analysis ? (
            <CivicCard padding="lg" style={styles.loadingCard}>
              <ActivityIndicator size="large" color={COLORS.inkBlack} />
              <Text style={styles.loadingTitle}>Running CivicAI Triage</Text>
              <Text style={styles.loadingSub}>
                Generating summary, checking nearby duplicate reports, and identifying the
                responsible municipal department...
              </Text>
            </CivicCard>
          ) : (
            <>
              {/* Dark Complaint Classification Card */}
              <CivicCard variant="dark" padding="lg" style={styles.heroCard}>
                <View style={styles.heroTopRow}>
                  <Text style={styles.heroEyebrow}>{t.ai.triageComplete}</Text>
                  <View style={styles.categoryTag}>
                    <Text style={styles.categoryTagText}>{selectedCategory}</Text>
                  </View>
                </View>

                <Text style={styles.heroTitle}>{analysis.generatedTitle}</Text>
                <Text style={styles.heroSummary}>{analysis.aiSummary}</Text>
              </CivicCard>

              {/* Structured AI Outputs */}
              <View style={styles.splitRow}>
                <CivicCard variant="iceBlue" style={styles.splitCard}>
                  <Text style={styles.splitLabelIce}>{t.ai.suggestedDept}</Text>
                  <Text style={styles.splitValueIce}>{deptMeta.department}</Text>
                  <Text style={styles.splitReasonIce}>{deptMeta.reasoning}</Text>
                </CivicCard>

                <CivicCard style={styles.splitCard}>
                  <Text style={styles.splitLabelMuted}>{t.ai.reportLocation}</Text>
                  <Text style={styles.splitValueLight}>{draft.location}</Text>
                  <Text style={styles.splitReasonLight}>Location Verified</Text>
                </CivicCard>
              </View>

              {/* Explainable Checks: Duplicate, Completeness, Routing Readiness */}
              <CivicCard style={styles.checksCard}>
                {/* Duplicate Check */}
                <View style={styles.checkRow}>
                  <View
                    style={[
                      styles.checkIconCircle,
                      analysis.duplicateCheck.hasDuplicate
                        ? styles.warnCircle
                        : styles.passCircle,
                    ]}
                  >
                    {analysis.duplicateCheck.hasDuplicate ? (
                      <AlertTriangle size={18} color={COLORS.onWarningContainer} />
                    ) : (
                      <CheckCircle2 size={18} color={COLORS.onSuccessContainer} />
                    )}
                  </View>
                  <View style={styles.checkTextCol}>
                    <Text style={styles.checkTitle}>
                      {analysis.duplicateCheck.hasDuplicate
                        ? t.ai.duplicateFound
                        : t.ai.duplicatePassed}
                    </Text>
                    <Text style={styles.checkDetail}>
                      {analysis.duplicateCheck.explanation}
                    </Text>
                  </View>
                </View>

                {/* Completeness Checks */}
                <View style={[styles.checkSection, styles.dividerTop]}>
                  <View style={styles.checkHeaderRow}>
                    <Info size={16} color={COLORS.lightSecondary} />
                    <Text style={styles.checkTitle}>{t.ai.completenessTitle}</Text>
                  </View>
                  {analysis.completenessChecks.map((item) => (
                    <View key={item.label} style={styles.completenessItem}>
                      <View
                        style={[
                          styles.miniDot,
                          item.passed ? styles.miniDotPass : styles.miniDotWarn,
                        ]}
                      />
                      <View style={styles.completenessBody}>
                        <Text style={styles.completenessLabel}>{item.label}</Text>
                        <Text style={styles.completenessDetail}>{item.detail}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Intelligent Routing Readiness */}
                <View style={[styles.checkRow, styles.dividerTop]}>
                  <View style={[styles.checkIconCircle, styles.iceCircle]}>
                    <GitBranch size={18} color={COLORS.onIceBlue} />
                  </View>
                  <View style={styles.checkTextCol}>
                    <Text style={styles.checkTitle}>{t.ai.routingReady}</Text>
                    <Text style={styles.checkDetail}>
                      {deptMeta.unit} • {analysis.routingReadiness}
                    </Text>
                  </View>
                </View>
              </CivicCard>

              <Text style={styles.prototypeDisclaimer}>
                Prototype mode: confirming saves this grievance locally on your device for
                tracking demonstration and does not transmit to a live government office.
              </Text>
            </>
          )}
        </ScrollView>

        {/* Footer Actions */}
        {!analyzing && analysis ? (
          <View style={styles.footer}>
            <CivicButton
              label={t.ai.confirmSubmit}
              loading={submitting}
              onPress={handleConfirmSubmit}
            />
            <CivicButton
              label={t.ai.editCategory}
              variant="outline"
              compact
              onPress={() => setCategoryModalVisible(true)}
            />
          </View>
        ) : null}
      </View>

      {/* Manual Category Override Modal */}
      <CivicModal
        visible={categoryModalVisible}
        onClose={() => setCategoryModalVisible(false)}
        title="Edit Category Manually"
        subtitle="Select the category that best matches this grievance"
      >
        <View style={styles.categoryList}>
          {GRIEVANCE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            const info = CATEGORY_DEPARTMENT_MAP[category];
            return (
              <Pressable
                key={category}
                onPress={() => {
                  setSelectedCategory(category);
                  setDraft((prev) => ({ ...prev, category }));
                  setCategoryModalVisible(false);
                }}
                style={[styles.categoryOption, active && styles.categoryOptionActive]}
              >
                <Text style={styles.categoryOptionTitle}>{category}</Text>
                <Text style={styles.categoryOptionDept}>
                  Routes to {info.department}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </CivicModal>

      {/* Submission Confirmed Modal */}
      <CivicModal
        visible={Boolean(submittedComplaint)}
        onClose={() => {
          if (submittedComplaint) {
            const target = submittedComplaint;
            setSubmittedComplaint(null);
            onSubmitComplete(target);
          }
        }}
        title="Grievance Recorded"
        subtitle={
          submittedComplaint
            ? `Reference ID ${submittedComplaint.referenceId}`
            : undefined
        }
      >
        {submittedComplaint ? (
          <View style={styles.successBody}>
            <View style={styles.successBanner}>
              <CheckCircle2 size={22} color={COLORS.onSuccessContainer} />
              <Text style={styles.successBannerText}>
                Saved to My Complaints and routed in local prototype mode to{' '}
                {submittedComplaint.department}.
              </Text>
            </View>
            <CivicButton
              label="View in My Complaints"
              onPress={() => {
                const target = submittedComplaint;
                setSubmittedComplaint(null);
                onSubmitComplete(target);
              }}
            />
          </View>
        ) : null}
      </CivicModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.lightSurface,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  scrollContent: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  sparkleCircle: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingCard: {
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.xl,
  },
  loadingTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  loadingSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
    textAlign: 'center',
  },
  heroCard: {
    gap: SPACING.sm,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  heroEyebrow: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.iceBlue,
    letterSpacing: 0.5,
  },
  categoryTag: {
    backgroundColor: 'rgba(202, 240, 251, 0.16)',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  categoryTagText: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.iceBlue,
    fontSize: 11,
  },
  heroTitle: {
    ...TYPOGRAPHY.headlineLg,
    color: COLORS.onInkBlack,
  },
  heroSummary: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.darkOnSurfaceVariant,
  },
  splitRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  splitCard: {
    flex: 1,
    gap: SPACING.xs,
  },
  splitLabelIce: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  splitValueIce: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.onIceBlue,
  },
  splitReasonIce: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.onIceBlue,
  },
  splitLabelMuted: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  splitValueLight: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  splitReasonLight: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  checksCard: {
    gap: SPACING.md,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm + 2,
  },
  checkSection: {
    gap: SPACING.sm,
  },
  checkHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dividerTop: {
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightOutlineVariant,
  },
  checkIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passCircle: {
    backgroundColor: COLORS.successContainer,
  },
  warnCircle: {
    backgroundColor: COLORS.warningContainer,
  },
  iceCircle: {
    backgroundColor: COLORS.iceBlue,
  },
  checkTextCol: {
    flex: 1,
    gap: 2,
  },
  checkTitle: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  checkDetail: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  completenessItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
    marginTop: 5,
  },
  miniDotPass: {
    backgroundColor: COLORS.success,
  },
  miniDotWarn: {
    backgroundColor: COLORS.warning,
  },
  completenessBody: {
    flex: 1,
  },
  completenessLabel: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurface,
  },
  completenessDetail: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  prototypeDisclaimer: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: SPACING.sm,
  },
  footer: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    paddingTop: SPACING.sm,
    gap: SPACING.sm,
    backgroundColor: COLORS.lightSurface,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightOutlineVariant,
  },
  categoryList: {
    gap: SPACING.xs + 2,
  },
  categoryOption: {
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 2,
  },
  categoryOptionActive: {
    backgroundColor: COLORS.iceBlue,
    borderColor: COLORS.inkBlack,
  },
  categoryOptionTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  categoryOptionDept: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  successBody: {
    gap: SPACING.md,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.successContainer,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  successBannerText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.onSuccessContainer,
    flex: 1,
  },
});
