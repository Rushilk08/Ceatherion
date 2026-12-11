export const COLORS = {
  iceBlue: '#CAF0FB',
  onIceBlue: '#141515',
  inkBlack: '#141515',
  onInkBlack: '#FFFFFF',

  success: '#166534',
  onSuccess: '#FFFFFF',
  successContainer: '#DCFCE7',
  onSuccessContainer: '#14532D',

  warning: '#92400E',
  onWarning: '#FFFFFF',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#78350F',

  lightPrimary: '#141515',
  lightOnPrimary: '#FFFFFF',
  lightPrimaryContainer: '#CAF0FB',
  lightOnPrimaryContainer: '#0D353E',
  lightSecondary: '#40646D',
  lightOnSecondary: '#FFFFFF',
  lightSecondaryContainer: '#E5F3F8',
  lightOnSecondaryContainer: '#284C55',
  lightError: '#BA1A1A',
  lightOnError: '#FFFFFF',
  lightErrorContainer: '#FFDAD6',
  lightOnErrorContainer: '#93000A',

  lightBackground: '#F6F7F8',
  lightOnBackground: '#141515',
  lightSurface: '#F6F7F8',
  lightSurfaceContainerLowest: '#FFFFFF',
  lightSurfaceContainerLow: '#F1F2F3',
  lightSurfaceContainer: '#E9ECEE',
  lightSurfaceContainerHigh: '#E2E4E7',
  lightOnSurface: '#141515',
  lightOnSurfaceVariant: '#5D5E5F',
  lightOutline: '#71787A',
  lightOutlineVariant: '#DDE4E6',

  darkPrimary: '#CAF0FB',
  darkOnPrimary: '#0D353E',
  darkPrimaryContainer: '#284C55',
  darkOnPrimaryContainer: '#D7F6FF',
  darkSecondary: '#A7CDD7',
  darkOnSecondary: '#0D353E',
  darkSecondaryContainer: '#253236',
  darkOnSecondaryContainer: '#D7E5EA',
  darkBackground: '#121414',
  darkSurface: '#121414',
  darkSurfaceContainerLow: '#1A1C1C',
  darkOnSurface: '#E2E2E3',
  darkOnSurfaceVariant: '#C1C8CA',
  darkOutlineVariant: '#41484A',
} as const;

export const RADIUS = {
  sm: 6,
  default: 10,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  section: 40,
  pageMargin: 24,
} as const;

export const FONT_FAMILIES = {
  display: 'Archivo_700Bold',
  headlineBold: 'Archivo_700Bold',
  headlineSemi: 'Archivo_600SemiBold',
  bodyRegular: 'Lato_400Regular',
  bodyBold: 'Lato_700Bold',
  mono: 'SplineSansMono_500Medium',
} as const;

export const TYPOGRAPHY = {
  displayLg: {
    fontFamily: FONT_FAMILIES.display,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.75,
  },
  displayLgMobile: {
    fontFamily: FONT_FAMILIES.display,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  headlineLg: {
    fontFamily: FONT_FAMILIES.headlineBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  headlineMd: {
    fontFamily: FONT_FAMILIES.headlineSemi,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  titleMd: {
    fontFamily: FONT_FAMILIES.headlineSemi,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  bodyLg: {
    fontFamily: FONT_FAMILIES.bodyRegular,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: FONT_FAMILIES.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodyMdBold: {
    fontFamily: FONT_FAMILIES.bodyBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodySm: {
    fontFamily: FONT_FAMILIES.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  labelLg: {
    fontFamily: FONT_FAMILIES.bodyBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.15,
  },
  labelSm: {
    fontFamily: FONT_FAMILIES.bodyBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
  },
  monoSm: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
} as const;

export const CARD_SHADOW = {
  shadowColor: '#141515',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.04,
  shadowRadius: 8,
  elevation: 2,
} as const;
