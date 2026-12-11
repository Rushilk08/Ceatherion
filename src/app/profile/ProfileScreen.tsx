import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  Accessibility,
  BadgeCheck,
  ChevronRight,
  HelpCircle,
  Languages,
  Lock,
} from 'lucide-react-native';
import { CARD_SHADOW, COLORS, RADIUS, SPACING, TYPOGRAPHY } from '../../constants/theme';
import { CivicButton } from '../../components/buttons/CivicButton';
import { CivicCard } from '../../components/cards/CivicCard';
import { CitizenAvatar } from '../../components/common/CitizenAvatar';
import { CivicModal } from '../../components/common/CivicModal';
import { CivicInput } from '../../components/forms/CivicInput';
import { useCivicStore } from '../../hooks/useCivicStore';
import { AppLanguage } from '../../types/civic';

type ProfileModalKey =
  | null
  | 'personal'
  | 'language'
  | 'accessibility'
  | 'privacy'
  | 'help'
  | 'signout';

const LANGUAGES: AppLanguage[] = ['English', 'Hindi', 'Marathi', 'Tamil', 'Kannada'];

interface ProfileScreenProps {
  onSignedOut: () => void;
}

export function ProfileScreen({ onSignedOut }: ProfileScreenProps) {
  const { profile, t, updateProfile, signOut } = useCivicStore();
  const [activeModal, setActiveModal] = useState<ProfileModalKey>(null);

  // Personal info edit state
  const [editName, setEditName] = useState(profile.fullName);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editEmail, setEditEmail] = useState(profile.email);
  const [saving, setSaving] = useState(false);

  // Privacy password state
  const [newPass, setNewPass] = useState('');
  const [passUpdated, setPassUpdated] = useState(false);

  const openPersonalModal = () => {
    setEditName(profile.fullName);
    setEditPhone(profile.phone);
    setEditEmail(profile.email);
    setActiveModal('personal');
  };

  const handlePickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Required', 'Allow photo access to update profile picture.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: true,
        aspect: [1, 1],
      });
      if (!res.canceled && res.assets.length > 0) {
        await updateProfile({ ...profile, avatarUri: res.assets[0].uri });
      }
    } catch {
      Alert.alert('Unavailable', 'Photo picker is unavailable on this device.');
    }
  };

  const handleSavePersonal = async () => {
    if (editName.trim().length < 2) return;
    setSaving(true);
    try {
      await updateProfile({
        ...profile,
        fullName: editName.trim(),
        phone: editPhone.trim(),
        email: editEmail.trim(),
      });
      setActiveModal(null);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAccessibility = async (
    key: keyof typeof profile.accessibility,
    val: boolean
  ) => {
    await updateProfile({
      ...profile,
      accessibility: {
        ...profile.accessibility,
        [key]: val,
      },
    });
  };

  const handleConfirmSignOut = async () => {
    setActiveModal(null);
    await signOut();
    onSignedOut();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.heading}>{t.profile.title}</Text>
          <Pressable
            onPress={openPersonalModal}
            style={({ pressed }) => [styles.editPill, pressed && styles.pressed]}
          >
            <Text style={styles.editPillText}>{t.profile.editProfile}</Text>
          </Pressable>
        </View>

        {/* Citizen Identity Card */}
        <CivicCard variant="dark" padding="lg" style={styles.identityCard}>
          <Pressable onPress={handlePickAvatar}>
            <CitizenAvatar
              name={profile.fullName}
              uri={profile.avatarUri}
              size={64}
              borderColor={COLORS.iceBlue}
              borderWidth={2}
            />
          </Pressable>
          <View style={styles.identityMeta}>
            <Text style={styles.identityName}>{profile.fullName}</Text>
            <Text style={styles.identityId}>
              {t.profile.citizenId} • {profile.citizenId}
            </Text>
          </View>
        </CivicCard>

        {/* Account & Preferences List */}
        <View style={styles.menuCard}>
          <Pressable
            onPress={openPersonalModal}
            style={({ pressed }) => [styles.menuRow, styles.rowBorder, pressed && styles.rowPressed]}
          >
            <View style={styles.menuLeft}>
              <BadgeCheck size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
              <Text style={styles.menuLabel}>{t.profile.personalInfo}</Text>
            </View>
            <ChevronRight size={18} color={COLORS.lightOnSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => setActiveModal('language')}
            style={({ pressed }) => [styles.menuRow, styles.rowBorder, pressed && styles.rowPressed]}
          >
            <View style={styles.menuLeft}>
              <Languages size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
              <Text style={styles.menuLabel}>{t.profile.languagePreferences}</Text>
            </View>
            <Text style={styles.menuRightValue}>{profile.language} &gt;</Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveModal('accessibility')}
            style={({ pressed }) => [styles.menuRow, styles.rowBorder, pressed && styles.rowPressed]}
          >
            <View style={styles.menuLeft}>
              <Accessibility size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
              <Text style={styles.menuLabel}>{t.profile.accessibilitySettings}</Text>
            </View>
            <ChevronRight size={18} color={COLORS.lightOnSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => {
              setPassUpdated(false);
              setNewPass('');
              setActiveModal('privacy');
            }}
            style={({ pressed }) => [styles.menuRow, styles.rowBorder, pressed && styles.rowPressed]}
          >
            <View style={styles.menuLeft}>
              <Lock size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
              <Text style={styles.menuLabel}>{t.profile.privacySecurity}</Text>
            </View>
            <ChevronRight size={18} color={COLORS.lightOnSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => setActiveModal('help')}
            style={({ pressed }) => [styles.menuRow, pressed && styles.rowPressed]}
          >
            <View style={styles.menuLeft}>
              <HelpCircle size={19} color={COLORS.lightOnSurface} strokeWidth={2} />
              <Text style={styles.menuLabel}>{t.profile.helpSupport}</Text>
            </View>
            <ChevronRight size={18} color={COLORS.lightOnSurfaceVariant} />
          </Pressable>
        </View>

        <CivicButton
          label={t.profile.signOut}
          variant="dangerOutline"
          compact
          onPress={() => setActiveModal('signout')}
        />
      </ScrollView>

      {/* Personal Information Modal */}
      <CivicModal
        visible={activeModal === 'personal'}
        onClose={() => setActiveModal(null)}
        title="Personal Information"
        subtitle={`Citizen ID • ${profile.citizenId}`}
      >
        <CivicButton
          label="Change Profile Photo"
          variant="secondary"
          compact
          onPress={handlePickAvatar}
        />
        <CivicInput label="Full Name" value={editName} onChangeText={setEditName} />
        <CivicInput
          label="Mobile Number"
          value={editPhone}
          onChangeText={setEditPhone}
          keyboardType="phone-pad"
        />
        <CivicInput
          label="Email Address"
          value={editEmail}
          onChangeText={setEditEmail}
          autoCapitalize="none"
        />
        <CivicButton label="Save Changes" loading={saving} onPress={handleSavePersonal} />
      </CivicModal>

      {/* Language Modal */}
      <CivicModal
        visible={activeModal === 'language'}
        onClose={() => setActiveModal(null)}
        title={t.profile.languagePreferences}
        subtitle={t.profile.languageSubtitle}
      >
        {LANGUAGES.map((lang) => {
          const active = profile.language === lang;
          return (
            <Pressable
              key={lang}
              onPress={async () => {
                await updateProfile({ ...profile, language: lang });
                setActiveModal(null);
              }}
              style={[styles.optionRow, active && styles.optionRowActive]}
            >
              <Text style={styles.optionText}>{lang}</Text>
              {active ? <Text style={styles.activeCheck}>{t.profile.selected}</Text> : null}
            </Pressable>
          );
        })}
      </CivicModal>

      {/* Accessibility Modal */}
      <CivicModal
        visible={activeModal === 'accessibility'}
        onClose={() => setActiveModal(null)}
        title="Accessibility Settings"
        subtitle="Customize readability and motion preferences"
      >
        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleTitle}>Larger Text Mode</Text>
            <Text style={styles.toggleSub}>Increases reading comfort across forms</Text>
          </View>
          <Switch
            value={profile.accessibility.largeText}
            onValueChange={(v) => handleToggleAccessibility('largeText', v)}
            trackColor={{ false: COLORS.lightSurfaceContainerHigh, true: COLORS.iceBlue }}
            thumbColor={COLORS.inkBlack}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleTitle}>High Contrast Status Badges</Text>
            <Text style={styles.toggleSub}>Adds defined borders to complaint badges</Text>
          </View>
          <Switch
            value={profile.accessibility.highContrastBadges}
            onValueChange={(v) => handleToggleAccessibility('highContrastBadges', v)}
            trackColor={{ false: COLORS.lightSurfaceContainerHigh, true: COLORS.iceBlue }}
            thumbColor={COLORS.inkBlack}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleTitle}>Reduce Motion</Text>
            <Text style={styles.toggleSub}>Minimizes screen entry transitions</Text>
          </View>
          <Switch
            value={profile.accessibility.reduceMotion}
            onValueChange={(v) => handleToggleAccessibility('reduceMotion', v)}
            trackColor={{ false: COLORS.lightSurfaceContainerHigh, true: COLORS.iceBlue }}
            thumbColor={COLORS.inkBlack}
          />
        </View>
      </CivicModal>

      {/* Privacy & Security Modal */}
      <CivicModal
        visible={activeModal === 'privacy'}
        onClose={() => setActiveModal(null)}
        title="Privacy & Security"
        subtitle="Manage account protection & local prototype storage"
      >
        <View style={styles.toggleRow}>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleTitle}>Quick OTP / Biometric Sign-In</Text>
            <Text style={styles.toggleSub}>Allow fast verification on this device</Text>
          </View>
          <Switch
            value={profile.accessibility.biometricQuickSignIn}
            onValueChange={(v) => handleToggleAccessibility('biometricQuickSignIn', v)}
            trackColor={{ false: COLORS.lightSurfaceContainerHigh, true: COLORS.iceBlue }}
            thumbColor={COLORS.inkBlack}
          />
        </View>

        <CivicInput
          label="Update Password (Demo)"
          value={newPass}
          onChangeText={setNewPass}
          isPassword
          placeholder="Enter new password"
        />
        {passUpdated ? (
          <Text style={styles.passSaved}>Password updated for this session.</Text>
        ) : null}
        <CivicButton
          label="Update Password"
          compact
          onPress={() => {
            if (newPass.length >= 6) {
              setPassUpdated(true);
              setNewPass('');
            }
          }}
        />
      </CivicModal>

      {/* Help & FAQs Modal */}
      <CivicModal
        visible={activeModal === 'help'}
        onClose={() => setActiveModal(null)}
        title="Help, Support & FAQs"
        subtitle="CivicAI Citizen Guide"
      >
        <View style={styles.faqItem}>
          <Text style={styles.faqQ}>How does AI Complaint Analysis work?</Text>
          <Text style={styles.faqA}>
            CivicAI generates a clean summary, checks for nearby duplicate tickets, verifies
            details, and suggests the municipal department before you confirm submission.
          </Text>
        </View>
        <View style={styles.faqItem}>
          <Text style={styles.faqQ}>Can I edit the suggested category?</Text>
          <Text style={styles.faqA}>
            Yes. On the AI Analysis screen, tap &ldquo;Edit Category Manually&rdquo; to pick any civic
            category before submitting.
          </Text>
        </View>
        <View style={styles.faqItem}>
          <Text style={styles.faqQ}>Prototype Notice</Text>
          <Text style={styles.faqA}>
            This mobile prototype stores grievances locally using AsyncStorage and uses
            modular mock services. No live municipal office receives submissions here.
          </Text>
        </View>
      </CivicModal>

      {/* Sign Out Confirmation Modal */}
      <CivicModal
        visible={activeModal === 'signout'}
        onClose={() => setActiveModal(null)}
        title="Sign Out of CivicAI?"
        subtitle="Your locally saved complaints and preferences remain preserved."
      >
        <CivicButton label="Confirm Sign Out" onPress={handleConfirmSignOut} />
        <CivicButton
          label="Cancel"
          variant="outline"
          compact
          onPress={() => setActiveModal(null)}
        />
      </CivicModal>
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
  editPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.iceBlue,
  },
  editPillText: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  identityMeta: {
    flex: 1,
  },
  identityName: {
    ...TYPOGRAPHY.headlineMd,
    color: COLORS.onInkBlack,
  },
  identityId: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.iceBlue,
    marginTop: 2,
  },
  identityAddress: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.darkOnSurfaceVariant,
    marginTop: SPACING.xs,
  },
  menuCard: {
    backgroundColor: COLORS.lightSurfaceContainerLowest,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  menuRow: {
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightOutlineVariant,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
  },
  menuLabel: {
    ...TYPOGRAPHY.bodyMd,
    color: COLORS.lightOnSurface,
  },
  menuRightValue: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  rowPressed: {
    backgroundColor: COLORS.lightSurfaceContainerLow,
  },
  pressed: {
    opacity: 0.85,
  },
  addrCard: {
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 4,
  },
  addrCardActive: {
    backgroundColor: COLORS.iceBlue,
    borderColor: COLORS.inkBlack,
  },
  addrTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  addrLabel: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  addrWard: {
    ...TYPOGRAPHY.monoSm,
    color: COLORS.lightOnSurfaceVariant,
  },
  addrText: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurface,
  },
  defaultTag: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.lightSecondary,
    marginTop: 2,
  },
  addAddrSection: {
    gap: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightOutlineVariant,
  },
  subSectionTitle: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.lightOutlineVariant,
  },
  optionRowActive: {
    backgroundColor: COLORS.iceBlue,
    borderColor: COLORS.inkBlack,
  },
  optionText: {
    ...TYPOGRAPHY.titleMd,
    color: COLORS.lightOnSurface,
  },
  activeCheck: {
    ...TYPOGRAPHY.labelSm,
    color: COLORS.onIceBlue,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  toggleTextCol: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  toggleSub: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
  passSaved: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.success,
  },
  faqItem: {
    backgroundColor: COLORS.lightSurfaceContainerLow,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 4,
  },
  faqQ: {
    ...TYPOGRAPHY.labelLg,
    color: COLORS.lightOnSurface,
  },
  faqA: {
    ...TYPOGRAPHY.bodySm,
    color: COLORS.lightOnSurfaceVariant,
  },
});
