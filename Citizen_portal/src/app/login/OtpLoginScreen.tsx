import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldCheck, Smartphone } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { CivicCard } from '../../components/cards/CivicCard';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { CivicInput } from '../../components/forms/CivicInput';
import { useCivicStore } from '../../hooks/useCivicStore';
import { authService } from '../../services/authService';

interface OtpLoginScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function OtpLoginScreen({ onBack, onSuccess }: OtpLoginScreenProps) {
  const { verifyOtpSignIn } = useCivicStore();
  const [phone, setPhone] = useState('+91 98765 43210');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async () => {
    setError(undefined);
    const res = await authService.requestOtp(phone);
    if (!res.success) {
      setError(res.error);
      return;
    }
    setDemoOtp(res.demoOtp);
    setOtpInput(res.demoOtp);
    setOtpSent(true);
  };

  const handleVerify = async () => {
    setError(undefined);
    setLoading(true);
    try {
      const res = await verifyOtpSignIn(phone, otpInput);
      if (res.success) {
        onSuccess();
      } else {
        setError(res.error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            onBack={onBack}
            rightSlot={
              <View style={styles.badgePill}>
                <ShieldCheck size={15} color={COLORS.onIceBlue} />
                <Text style={styles.badgeText}>OTP Login</Text>
              </View>
            }
          />

          <View style={styles.centerBlock}>
            <View style={styles.titleBlock}>
              <Text style={styles.heading}>Sign In with OTP</Text>
              <Text style={styles.subheading}>
                Receive a one-time verification code on your registered citizen mobile number.
              </Text>
            </View>

            <CivicCard padding="lg" style={styles.card}>
              <CivicInput
                label="Mobile Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="+91 98765 43210"
              />

              {otpSent ? (
                <>
                  <View style={styles.demoNotice}>
                    <Smartphone size={16} color={COLORS.onIceBlue} />
                    <Text style={styles.demoNoticeText}>
                      Prototype OTP code: {demoOtp}
                    </Text>
                  </View>

                  <CivicInput
                    label="6-Digit Verification Code"
                    value={otpInput}
                    onChangeText={setOtpInput}
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholder="482910"
                  />
                </>
              ) : null}

              {error ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {!otpSent ? (
                <CivicButton label="Send Verification Code" onPress={handleRequestOtp} />
              ) : (
                <View style={styles.actionGroup}>
                  <CivicButton
                    label="Verify & Sign In"
                    loading={loading}
                    onPress={handleVerify}
                  />
                  <CivicButton
                    label="Resend OTP"
                    variant="outline"
                    compact
                    onPress={handleRequestOtp}
                  />
                </View>
              )}
            </CivicCard>
          </View>

          <View style={styles.spacer} />
        </ScrollView>
      </KeyboardAvoidingView>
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
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
  },
  badgeText: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  centerBlock: {
    gap: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  titleBlock: {
    gap: SPACING.xs,
  },
  heading: {
    ...TYPOGRAPHY.displayLgMobile,
    color: COLORS.lightOnSurface,
  },
  subheading: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurfaceVariant,
  },
  card: {
    gap: SPACING.md,
  },
  demoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.iceBlue,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  demoNoticeText: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.onIceBlue,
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
  actionGroup: {
    gap: SPACING.sm,
  },
  spacer: {
    height: 16,
  },
});
