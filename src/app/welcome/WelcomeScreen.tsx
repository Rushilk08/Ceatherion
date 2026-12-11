import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowUpRight, Landmark } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { useCivicStore } from '../../hooks/useCivicStore';

interface WelcomeScreenProps {
  onNavigateLogin: () => void;
}

const ONBOARDING_STEPS = [
  {
    title: 'Make Your City Better.',
    subtitle:
      'Report civic issues, track progress and help build a cleaner, safer community.',
  },
  {
    title: 'Smart Civic Triage.',
    subtitle:
      'Capture a photo and let CivicAI classify and route your issue to the right municipal team.',
  },
  {
    title: 'Transparent Updates.',
    subtitle:
      'Follow every stage from submission to verified field resolution across your city.',
  },
];

export function WelcomeScreen({ onNavigateLogin }: WelcomeScreenProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const { profile } = useCivicStore();
  const activeStep = ONBOARDING_STEPS[stepIndex];

  const handlePrimaryPress = () => {
    onNavigateLogin();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Animated.View
        entering={profile.accessibility.reduceMotion ? undefined : FadeIn.duration(220)}
        style={styles.container}
      >
        {/* Top Brand & Step Indicator */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBox}>
              <Landmark size={18} color={COLORS.onInkBlack} strokeWidth={2} />
            </View>
            <Text style={styles.brandName}>CivicAI</Text>
          </View>

          <View
            style={styles.dotsRow}
            accessibilityLabel={`Onboarding step ${stepIndex + 1} of 3`}
          >
            {ONBOARDING_STEPS.map((_, idx) => {
              const active = idx === stepIndex;
              return (
                <Pressable
                  key={idx}
                  onPress={() => setStepIndex(idx)}
                  hitSlop={8}
                  style={[styles.dot, active ? styles.dotActive : styles.dotInactive]}
                />
              );
            })}
          </View>
        </View>

        {/* Central Civic Illustration */}
        <View style={styles.illustrationWrap}>
          <Image
            source={require('../../assets/images/welcome-illustration.png')}
            style={styles.illustration}
            accessibilityLabel="Citizen photographing a road pothole with CivicAI"
          />
        </View>

        {/* Lower Headline & Actions */}
        <View style={styles.footerBlock}>
          <View style={styles.copyBlock}>
            <Text style={styles.heading}>{activeStep.title}</Text>
            <Text style={styles.description}>{activeStep.subtitle}</Text>
          </View>

          <View style={styles.actionsRow}>
            <CivicButton
              label="Get Started"
              onPress={handlePrimaryPress}
              style={styles.getStartedBtn}
              rightBadgeIcon={
                <ArrowUpRight size={18} color={COLORS.lightOnSurface} strokeWidth={2.2} />
              }
            />
          </View>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.iceBlue,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: SPACING.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  logoBox: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.inkBlack,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.onIceBlue,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dot: {
    height: 6,
    borderRadius: RADIUS.full,
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.inkBlack,
  },
  dotInactive: {
    width: 6,
    backgroundColor: COLORS.lightSurfaceContainerLowest,
  },
  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
  },
  illustration: {
    width: 288,
    height: 288,
    borderRadius: RADIUS.xl,
    resizeMode: 'contain',
  },
  footerBlock: {
    gap: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  copyBlock: {
    gap: SPACING.sm,
  },
  heading: {
    ...TYPOGRAPHY.displayLgMobile,
    color: COLORS.onIceBlue,
  },
  description: {
    ...TYPOGRAPHY.bodyLg,
    color: COLORS.onIceBlue,
  },
  actionsRow: {
    paddingTop: SPACING.sm,
  },
  getStartedBtn: {
    width: '100%',
  },
});
