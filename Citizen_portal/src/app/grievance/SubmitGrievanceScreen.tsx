import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  CheckCircle2,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react-native';
import { GRIEVANCE_CATEGORIES } from '../../constants/mockData';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { CivicCard } from '../../components/cards/CivicCard';
import { CivicModal } from '../../components/common/CivicModal';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { CivicInput } from '../../components/forms/CivicInput';
import { useCivicStore } from '../../hooks/useCivicStore';
import { aiAnalysisService, PhotoAnalysisResult } from '../../services/aiAnalysisService';
import { fetchCurrentGpsLocation, GpsResult } from '../../services/locationService';

interface SubmitGrievanceScreenProps {
  onBack: () => void;
  onRunAnalysis: () => void;
}

type GpsStatus = 'detecting' | 'locked' | 'denied' | 'error';

export function SubmitGrievanceScreen({
  onBack,
  onRunAnalysis,
}: SubmitGrievanceScreenProps) {
  const { draft, setDraft, t } = useCivicStore();
  const [validationError, setValidationError] = useState<string | undefined>();
  const [aiHelpVisible, setAiHelpVisible] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>('detecting');
  const [gpsCoords, setGpsCoords] = useState<string | null>(null);
  const [photoChecking, setPhotoChecking] = useState(false);
  const [photoCheck, setPhotoCheck] = useState<PhotoAnalysisResult | null>(null);

  const applyGpsResult = useCallback(
    (res: GpsResult) => {
      if (res.status === 'locked') {
        setGpsCoords(res.coords);
        setDraft((prev) => ({
          ...prev,
          location: res.location,
          ward: res.ward,
          latitude: res.latitude,
          longitude: res.longitude,
        }));
        setGpsStatus('locked');
      } else {
        setGpsStatus(res.status);
      }
    },
    [setDraft]
  );

  useEffect(() => {
    let active = true;
    fetchCurrentGpsLocation().then((res) => {
      if (active) applyGpsResult(res);
    });
    return () => {
      active = false;
    };
  }, [applyGpsResult]);

  const progress = useMemo(() => {
    let steps = 1; // Category always selected
    if (draft.photos.length > 0) steps += 1;
    if (draft.description.trim().length >= 10) steps += 1;
    if (gpsStatus === 'locked' || draft.location.trim().length >= 3) steps += 1;
    const pct = Math.round((steps / 4) * 100);
    return { steps, pct };
  }, [draft, gpsStatus]);

  const runPhotoVerification = useCallback(
    async (photoUri: string) => {
      setPhotoChecking(true);
      setValidationError(undefined);
      try {
        const [latStr, lngStr] = (gpsCoords || '12.2958, 76.6394').split(',');
        const lat = parseFloat(latStr) || 12.2958;
        const lng = parseFloat(lngStr) || 76.6394;
        const res = await aiAnalysisService.analyzePhoto(
          photoUri,
          lat,
          lng,
          draft.description
        );
        setPhotoCheck(res);
        if (res.aiAvailable && res.authenticityStatus !== 'FAKE') {
          setDraft((prev) => ({
            ...prev,
            category: res.category,
            description: res.description || prev.description,
          }));
        }
      } finally {
        setPhotoChecking(false);
      }
    },
    [draft.description, gpsCoords, setDraft]
  );

  const handleOpenCamera = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Camera Permission Needed',
          'Please allow camera access in your device settings to capture issue evidence.'
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        allowsEditing: false,
        base64: true,
      });
      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        const uri = asset.uri;
        const b64 = asset.base64
          ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
          : undefined;
        setDraft((prev) => ({
          ...prev,
          photos: [...prev.photos, uri],
          photoBase64: b64 || prev.photoBase64,
        }));
        void runPhotoVerification(uri);
      }
    } catch {
      Alert.alert(
        'Camera Unavailable',
        'Camera capture is not available on this device or simulator.'
      );
    }
  };

  const handleRemovePhoto = (index: number) => {
    setDraft((prev) => {
      const nextPhotos = prev.photos.filter((_, i) => i !== index);
      if (nextPhotos.length === 0) setPhotoCheck(null);
      return {
        ...prev,
        photos: nextPhotos,
      };
    });
  };

  const handleRefreshGps = () => {
    setGpsStatus('detecting');
    fetchCurrentGpsLocation().then(applyGpsResult);
  };

  const handleRunAnalysis = () => {
    if (photoChecking) {
      setValidationError('Please wait while AI verifies your uploaded photo...');
      return;
    }
    if (photoCheck?.authenticityStatus === 'FAKE') {
      setValidationError(
        `Fake or manipulated image detected: ${photoCheck.authenticityReason}. Please upload a real photo.`
      );
      return;
    }
    if (draft.description.trim().length < 10) {
      setValidationError(
        'Please upload a photo or describe the civic issue in at least 10 characters.'
      );
      return;
    }
    if (gpsStatus === 'detecting') {
      setValidationError('Waiting for GPS location lock. Please wait a moment.');
      return;
    }
    if (draft.location.trim().length < 3) {
      setValidationError('Unable to detect location. Please enable GPS and retry.');
      return;
    }
    setValidationError(undefined);
    onRunAnalysis();
  };

  const locationSubtitle =
    gpsStatus === 'detecting'
      ? 'Auto-detecting current GPS...'
      : gpsStatus === 'denied'
        ? 'Location permission denied • Tap Retry'
        : gpsStatus === 'error'
          ? 'GPS unavailable • Tap Retry'
          : `GPS Locked • ${draft.ward}${gpsCoords ? ` (${gpsCoords})` : ''}`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Bar */}
          <ScreenHeader
            title={t.grievance.title}
            onBack={onBack}
            rightSlot={
              <Pressable
                onPress={() => setAiHelpVisible(true)}
                accessibilityRole="button"
                accessibilityLabel="AI Help"
                style={({ pressed }) => [styles.aiHelpBtn, pressed && styles.pressed]}
              >
                <Sparkles size={18} color={COLORS.onIceBlue} strokeWidth={2} />
              </Pressable>
            }
          />

          {/* Step Progress Indicator */}
          <CivicCard style={styles.progressCard}>
            <View style={styles.progressTopRow}>
              <Text style={styles.progressLabel}>
                Step {progress.steps} of 4 • {t.grievance.stepCapture}
              </Text>
              <Text style={styles.progressPct}>{progress.pct}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress.pct}%` }]} />
            </View>
          </CivicCard>

          {/* Dark Evidence Capture Card */}
          <CivicCard variant="dark" padding="lg" style={styles.captureCard}>
            <View style={styles.captureIconCircle}>
              <Camera size={24} color={COLORS.onIceBlue} strokeWidth={2} />
            </View>
            <Text style={styles.captureTitle}>{t.grievance.captureTitle}</Text>
            <Text style={styles.captureSub}>{t.grievance.captureSub}</Text>

            <View style={styles.captureBtnRow}>
              <Pressable
                onPress={handleOpenCamera}
                style={({ pressed }) => [styles.cameraPill, pressed && styles.pressed]}
              >
                <Camera size={14} color={COLORS.onIceBlue} strokeWidth={2.2} />
                <Text style={styles.cameraPillText}>{t.grievance.openCamera}</Text>
              </Pressable>
            </View>

            {draft.photos.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.thumbRow}
              >
                {draft.photos.map((uri, idx) => (
                  <View key={`${uri}-${idx}`} style={styles.thumbWrap}>
                    <Image source={{ uri }} style={styles.thumbImage} />
                    <Pressable
                      onPress={() => handleRemovePhoto(idx)}
                      style={styles.removeThumbBtn}
                      accessibilityLabel="Remove photo"
                    >
                      <X size={12} color={COLORS.onInkBlack} />
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            ) : null}

            {photoChecking ? (
              <View style={styles.aiStatusBanner}>
                <ActivityIndicator size="small" color={COLORS.onIceBlue} />
                <Text style={styles.aiStatusText}>
                  AI is verifying photo authenticity (Real vs Fake) & auto-filling details...
                </Text>
              </View>
            ) : photoCheck && photoCheck.aiAvailable ? (
              <View
                style={[
                  styles.aiStatusBanner,
                  photoCheck.authenticityStatus === 'FAKE'
                    ? styles.aiFakeBanner
                    : styles.aiRealBanner,
                ]}
              >
                {photoCheck.authenticityStatus === 'FAKE' ? (
                  <ShieldAlert size={16} color="#FCA5A5" />
                ) : (
                  <CheckCircle2 size={16} color="#86EFAC" />
                )}
                <Text style={styles.aiStatusText}>
                  {photoCheck.authenticityStatus === 'FAKE'
                    ? `Fake / Non-Authentic Photo: ${photoCheck.authenticityReason}`
                    : photoCheck.authenticityStatus === 'REVIEW_REQUIRED'
                      ? `Needs Review • Auto-filled ${photoCheck.category} (${photoCheck.department}). Review & submit below.`
                      : `Real Photo Verified • Auto-filled ${photoCheck.category} (${photoCheck.department}). Ready to submit!`}
                </Text>
              </View>
            ) : null}
          </CivicCard>

          {/* Category & Auto-Detected Location Form */}
          <CivicCard style={styles.formCard}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{t.grievance.categoryLabel}</Text>
              <View style={styles.chipsWrap}>
                {GRIEVANCE_CATEGORIES.map((category) => {
                  const selected = draft.category === category;
                  return (
                    <Pressable
                      key={category}
                      onPress={() =>
                        setDraft((prev) => ({ ...prev, category }))
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={[
                        styles.chip,
                        selected ? styles.chipActive : styles.chipInactive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selected ? styles.chipTextActive : styles.chipTextInactive,
                        ]}
                      >
                        {category}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <CivicInput
              label={t.grievance.describeLabel}
              value={draft.description}
              onChangeText={(text) => {
                setDraft((prev) => ({ ...prev, description: text }));
                if (validationError) setValidationError(undefined);
              }}
              placeholder={t.grievance.describePlaceholder}
              multiline
            />

            <View style={styles.locationBox}>
              <View style={styles.locationLeft}>
                {gpsStatus === 'detecting' ? (
                  <ActivityIndicator size="small" color={COLORS.inkBlack} />
                ) : (
                  <MapPin size={18} color={COLORS.lightOnSurface} strokeWidth={2} />
                )}
                <View style={styles.locationTextCol}>
                  <Text style={styles.locationTitle} numberOfLines={1}>
                    {gpsStatus === 'detecting'
                      ? t.grievance.detectingLocation
                      : draft.location}
                  </Text>
                  <Text style={styles.locationMeta} numberOfLines={1}>
                    {locationSubtitle}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={handleRefreshGps}
                hitSlop={8}
                style={styles.refreshBtn}
                accessibilityRole="button"
                accessibilityLabel="Refresh GPS location"
              >
                <RefreshCw size={14} color={COLORS.lightOnSurface} />
                <Text style={styles.refreshText}>
                  {gpsStatus === 'denied' || gpsStatus === 'error'
                    ? t.grievance.retry
                    : t.grievance.refresh}
                </Text>
              </Pressable>
            </View>

            {validationError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{validationError}</Text>
              </View>
            ) : null}

            <CivicButton
              label={t.grievance.runAnalysis}
              onPress={handleRunAnalysis}
            />
          </CivicCard>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* AI Help Modal */}
      <CivicModal
        visible={aiHelpVisible}
        onClose={() => setAiHelpVisible(false)}
        title="How CivicAI Assists You"
        subtitle="Transparent grievance pre-check"
      >
        <Text style={styles.modalBodyText}>
          Before your report is logged, CivicAI generates a clear summary, checks whether a
          similar active complaint already exists nearby, verifies completeness, and
          suggests the municipal department responsible. You can review or edit the category
          before confirming submission.
        </Text>
        <CivicButton label="Got It" onPress={() => setAiHelpVisible(false)} />
      </CivicModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.lightSurface,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 116,
    gap: SPACING.md,
  },
  aiHelpBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCard: {
    gap: SPACING.sm,
  },
  progressTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressLabel: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  progressPct: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurface,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainer,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.inkBlack,
  },
  captureCard: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  captureIconCircle: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.onInkBlack,
    textAlign: 'center',
  },
  captureSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.darkOnSurfaceVariant,
    textAlign: 'center',
  },
  captureBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: SPACING.xs,
  },
  cameraPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
  },
  cameraPillText: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  thumbRow: {
    gap: SPACING.sm,
    paddingTop: SPACING.sm,
  },
  aiStatusBanner: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255,255,255,0.08)',
    width: '100%',
  },
  aiRealBanner: {
    borderWidth: 1,
    borderColor: 'rgba(134, 239, 172, 0.45)',
    backgroundColor: 'rgba(22, 163, 74, 0.22)',
  },
  aiFakeBanner: {
    borderWidth: 1,
    borderColor: 'rgba(252, 165, 165, 0.5)',
    backgroundColor: 'rgba(220, 38, 38, 0.25)',
  },
  aiReviewBanner: {
    borderWidth: 1,
    borderColor: 'rgba(253, 230, 138, 0.5)',
    backgroundColor: 'rgba(202, 138, 4, 0.2)',
  },
  aiStatusText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  thumbWrap: {
    position: 'relative',
  },
  thumbImage: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.iceBlue,
  },
  removeThumbBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.inkBlack,
    borderWidth: 1,
    borderColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    gap: SPACING.md,
  },
  fieldGroup: {
    gap: SPACING.xs + 2,
  },
  fieldLabel: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  chipActive: {
    backgroundColor: COLORS.iceBlue,
  },
  chipInactive: {
    backgroundColor: COLORS.lightSurfaceContainerLow,
  },
  chipText: {
    ...TYPOGRAPHY.labelSm,
  },
  chipTextActive: {
    color: COLORS.onIceBlue,
  },
  chipTextInactive: {
    color: COLORS.lightOnSurface,
  },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.lightSurfaceContainerLow,
    gap: SPACING.sm,
  },
  locationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  locationTextCol: {
    flex: 1,
  },
  locationTitle: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  locationMeta: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
  },
  refreshText: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightOnSurface,
  },
  errorBanner: {
    backgroundColor: COLORS.lightErrorContainer,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  errorText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnErrorContainer,
  },
  pressed: {
    opacity: 0.82,
  },
  modalBodyText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurface,
  },
});
