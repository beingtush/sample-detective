export const colors = {
  // Surface levels (Crate Digger Noir)
  backgroundDeep: '#0a0a0a',
  background: '#0e0e0e',
  surfaceDim: '#131313',
  surface: '#1c1b1b',
  surfaceHigh: '#201f1f',
  surfaceHighest: '#2a2a2a',
  surfaceElevated: '#353534',
  border: 'rgba(255,255,255,0.1)',
  borderSubtle: 'rgba(255,255,255,0.05)',
  // Primary (Amber/Gold)
  primary: '#f5a623',
  primaryLight: '#ffc880',
  primaryContainer: '#f5a623',
  // Secondary (Purple)
  accent: '#6001d1',
  accentLight: '#d2bbff',
  secondaryContainer: '#6001d1',
  // Text
  textPrimary: '#e5e2e1',
  textSecondary: '#9ca3af',
  textMuted: '#606060',
  onSurfaceVariant: '#d7c3ae',
  // Status
  success: '#22c55e',
  error: '#ef4444',
  warning: '#f59e0b',
  // Element type colors
  elementDrum: '#ef4444',
  elementVocal: '#8b5cf6',
  elementBass: '#3b82f6',
  elementMelody: '#10b981',
  elementBreak: '#f59e0b',
  elementOther: '#6b7280',
} as const;

export const typography = {
  // Font families
  headlineFamily: 'PlusJakartaSans_700Bold',
  headlineFamilyBlack: 'PlusJakartaSans_800ExtraBold',
  bodyFamily: 'Manrope_400Regular',
  bodyFamilyMedium: 'Manrope_500Medium',
  bodyFamilySemiBold: 'Manrope_600SemiBold',
  bodyFamilyBold: 'Manrope_700Bold',
  // Font sizes
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 28,
  '3xl': 34,
  '4xl': 40,
  // Line heights
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
  // Font weights
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  black: '800' as const,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
  '4xl': 64,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
} as const;

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
  glow: {
    shadowColor: '#f5a623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  purpleGlow: {
    shadowColor: '#6001d1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

export const CHAIN_COLORS = {
  originGradientStart: 'rgba(245, 166, 35, 0.6)',   // amber
  originGradientEnd: 'rgba(245, 166, 35, 0.1)',
  descendantGradientStart: 'rgba(16, 185, 129, 0.6)', // teal
  descendantGradientEnd: 'rgba(16, 185, 129, 0.1)',
  focusedBorder: '#8b5cf6',                           // purple
  focusedGlow: 'rgba(139, 92, 246, 0.3)',
  ribbonWidth: 12,
  ribbonLabelBg: 'rgba(255, 255, 255, 0.08)',
};

export const ELEMENT_COLORS: Record<string, string> = {
  'Drum Pattern': colors.elementDrum,
  'Drum Break': colors.elementDrum,
  'Drums': colors.elementDrum,
  'Vocal/Hook': colors.elementVocal,
  'Vocals': colors.elementVocal,
  'Hook': colors.elementVocal,
  'Bass Line': colors.elementBass,
  'Bass': colors.elementBass,
  'Melody': colors.elementMelody,
  'Strings': colors.elementMelody,
  'Horns': colors.elementMelody,
  'Break': colors.elementBreak,
  'Interpolation': colors.elementOther,
  'Replayed': colors.elementOther,
};

export function getElementColor(element: string): string {
  return ELEMENT_COLORS[element] ?? colors.elementOther;
}
