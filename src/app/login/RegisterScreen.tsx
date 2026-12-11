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
import { UserPlus } from 'lucide-react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { CivicCard } from '../../components/cards/CivicCard';
import { ScreenHeader } from '../../components/common/ScreenHeader';
import { CivicInput } from '../../components/forms/CivicInput';
import { useCivicStore } from '../../hooks/useCivicStore';
import { fetchCurrentGpsLocation } from '../../services/locationService';

interface RegisterScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function RegisterScreen({ onBack, onSuccess }: RegisterScreenProps) {
  const { register } = useCivicStore();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const handleAutoDetectLocation = async () => {
    setError(undefined);
    setDetectingLocation(true);
    try {
      const res = await fetchCurrentGpsLocation();
      if (res.status === 'locked') {
        setAddress(res.location);
      } else if (res.status === 'denied') {
        setError('Location permission denied. Please enter your locality manually.');
      } else {
        setError('Unable to detect GPS location. Please enter your locality manually.');
      }
    } finally {
      setDetectingLocation(false);
    }
  };

  const handleRegister = async () => {
    setError(undefined);
    setLoading(true);
    try {
      const res = await register({
        fullName,
        phone,
        email,
        ward: address.trim() || 'Downtown',
        address,
        password,
      });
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
                <UserPlus size={15} color={COLORS.onIceBlue} />
                <Text style={styles.badgeText}>New Citizen</Text>
              </View>
            }
          />

          <View style={styles.bodyBlock}>
            <View style={styles.titleBlock}>
              <Text style={styles.heading}>Create Account</Text>
              <Text style={styles.subheading}>
                Register for a CivicAI Citizen ID to report local issues and follow updates.
              </Text>
            </View>

            <CivicCard padding="lg" style={styles.card}>
              <CivicInput
                label="Full Name"
                value={fullName}
                onChangeText={setFullName}
                placeholder="e.g. Ananya Sharma"
              />
              <CivicInput
                label="Mobile Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="+91 98765 00000"
              />
              <CivicInput
                label="Email Address (Optional)"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="citizen@example.com"
              />
              <CivicInput
                label="Locality / Address"
                value={address}
                onChangeText={setAddress}
                placeholder="Enter locality or tap Auto Detect"
                rightActionLabel={detectingLocation ? 'Detecting...' : 'Auto Detect'}
                onRightActionPress={
                  detectingLocation ? undefined : handleAutoDetectLocation
                }
              />
              <CivicInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                isPassword
                placeholder="Minimum 6 characters"
              />

              {error ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <CivicButton
                label="Create Citizen Account"
                loading={loading}
                onPress={handleRegister}
              />
            </CivicCard>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already registered? </Text>
            <Pressable onPress={onBack} hitSlop={8}>
              <Text style={styles.footerLink}>Sign In</Text>
            </Pressable>
          </View>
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
    gap: SPACING.md,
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
  bodyBlock: {
    gap: SPACING.md,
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
  rowInputs: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  colLarge: {
    flex: 2,
  },
  colSmall: {
    flex: 1,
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
});
