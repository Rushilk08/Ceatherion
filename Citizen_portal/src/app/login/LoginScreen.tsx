import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MessageSquare, ShieldCheck } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { CivicCard } from '../../components/cards/CivicCard';
import { CivicModal } from '../../components/common/CivicModal';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { CivicInput } from '../../components/forms/CivicInput';
import { useCivicStore } from '../../hooks/useCivicStore';
import { validatePhoneOrEmail } from '../../utils/formatters';

interface LoginScreenProps {
  onBack: () => void;
  onSuccess: () => void;
  onNavigateOtp: () => void;
  onNavigateRegister: () => void;
}

export function LoginScreen({
  onBack,
  onSuccess,
  onNavigateOtp,
  onNavigateRegister,
}: LoginScreenProps) {
  const { signIn } = useCivicStore();
  const [identifier, setIdentifier] = useState('+91 98765 43210');
  const [password, setPassword] = useState('Password123');
  const [idError, setIdError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const [forgotVisible, setForgotVisible] = useState(false);
  const [resetContact, setResetContact] = useState('+91 98765 43210');
  const [resetSent, setResetSent] = useState(false);

  const handleSignIn = async () => {
    setFormError(undefined);
    const idCheck = validatePhoneOrEmail(identifier);
    setIdError(idCheck.valid ? undefined : idCheck.error);

    let passErr: string | undefined;
    if (!password || password.length < 6) {
      passErr = 'Password must be at least 6 characters.';
    }
    setPasswordError(passErr);

    if (!idCheck.valid || passErr) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await signIn(identifier, password);
      if (res.success) {
        onSuccess();
      } else {
        setFormError(res.error);
      }
    } finally {
      setSubmitting(false);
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
          {/* Top Back & Verified Badge */}
          <ScreenHeader
            onBack={onBack}
            rightSlot={
              <View style={styles.verifiedPill}>
                <ShieldCheck size={15} color={COLORS.onIceBlue} strokeWidth={2} />
                <Text style={styles.verifiedText}>Civic Portal</Text>
              </View>
            }
          />

          {/* Center Login Card */}
          <View style={styles.centerBlock}>
            <View style={styles.titleBlock}>
              <Text style={styles.heading}>Welcome Back</Text>
              <Text style={styles.subheading}>
                Sign in with your mobile number or Citizen ID to track and report grievances.
              </Text>
            </View>

            <CivicCard padding="lg" style={styles.formCard}>
              <CivicInput
                label="Mobile Number or Email"
                value={identifier}
                onChangeText={(text) => {
                  setIdentifier(text);
                  if (idError) setIdError(undefined);
                }}
                placeholder="+91 98765 43210"
                autoCapitalize="none"
                keyboardType="email-address"
                error={idError}
              />

              <CivicInput
                label="Password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError(undefined);
                }}
                placeholder="Enter your password"
                isPassword
                rightActionLabel="Forgot Password?"
                onRightActionPress={() => {
                  setResetSent(false);
                  setForgotVisible(true);
                }}
                error={passwordError}
              />

              {formError ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              ) : null}

              <CivicButton
                label="Sign In"
                loading={submitting}
                onPress={handleSignIn}
                style={styles.signInBtn}
              />

              <CivicButton
                label="Sign In with OTP"
                variant="secondary"
                leftIcon={
                  <MessageSquare size={17} color={COLORS.onIceBlue} strokeWidth={2} />
                }
                onPress={onNavigateOtp}
              />
            </CivicCard>
          </View>

          {/* Bottom Registration Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>New citizen? </Text>
            <Pressable onPress={onNavigateRegister} hitSlop={8}>
              <Text style={styles.footerLink}>Create an Account</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <CivicModal
        visible={forgotVisible}
        onClose={() => setForgotVisible(false)}
        title="Reset Password"
        subtitle="Demo prototype recovery"
      >
        {resetSent ? (
          <View style={styles.resetSuccessBox}>
            <Text style={styles.resetSuccessText}>
              Verification instructions simulated for {resetContact}. You can also sign in
              using the OTP flow on the previous screen.
            </Text>
            <CivicButton
              label="Done"
              onPress={() => setForgotVisible(false)}
            />
          </View>
        ) : (
          <View style={styles.modalForm}>
            <CivicInput
              label="Registered Mobile or Email"
              value={resetContact}
              onChangeText={setResetContact}
              placeholder="+91 98765 43210"
            />
            <CivicButton
              label="Send Recovery Code"
              onPress={() => setResetSent(true)}
            />
          </View>
        )}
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
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
  },
  verifiedText: {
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
  formCard: {
    gap: SPACING.md,
  },
  signInBtn: {
    marginTop: SPACING.xs,
  },
  errorBanner: {
    backgroundColor: COLORS.lightErrorContainer,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
  },
  errorBannerText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnErrorContainer,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: SPACING.sm,
  },
  footerText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurfaceVariant,
  },
  footerLink: {
    ...TYPOGRAPHY.bodyMdBold,
    color: COLORS.lightOnSurface,
    textDecorationLine: 'underline',
  },
  modalForm: {
    gap: SPACING.md,
  },
  resetSuccessBox: {
    gap: SPACING.md,
  },
  resetSuccessText: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurface,
  },
});
