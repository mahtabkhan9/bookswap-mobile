// ─── Design Tokens ────────────────────────────────────────────────────────────
// Single source of truth for all visual design values.
// NEVER hardcode colors or fonts in components — always import from here.

export const Colors = {
  // Brand Blue
  brand50:  '#eff6ff',
  brand100: '#dbeafe',
  brand200: '#bfdbfe',
  brand300: '#93c5fd',
  brand400: '#60a5fa',
  brand500: '#2563eb',   // primary buttons (Modern Blue)
  brand600: '#1d4ed8',   // pressed state
  brand700: '#1e40af',
  brand800: '#1e3a8a',
  brand900: '#172554',

  // Grays (High contrast Black & White)
  gray50:  '#ffffff',   // pure white background
  gray100: '#f4f4f5',   // subtle surface
  gray200: '#e4e4e7',   // borders
  gray300: '#d4d4d8',   // dividers
  gray400: '#a1a1aa',   // placeholder text
  gray500: '#71717a',   // muted text
  gray600: '#52525b',   // body text
  gray700: '#3f3f46',
  gray800: '#27272a',
  gray900: '#09090b',   // headings / almost black
  black:   '#000000',   // pure black

  // Semantic aliases
  background:    '#ffffff',   // Pure white bg for modern startup look
  surface:       '#ffffff',
  primary:       '#2563eb',
  primaryPress:  '#1d4ed8',
  primaryLight:  '#eff6ff',
  primaryBorder: '#bfdbfe',
  primaryText:   '#1e40af',
  textPrimary:   '#000000',   // Pure Black
  textSecondary: '#52525b',
  textMuted:     '#a1a1aa',
  border:        '#e4e4e7',
  divider:       '#f4f4f5',
  white:         '#ffffff',

  // Status
  success:      '#000000',    // Replaced with black for minimal look, or keep green? Let's keep a stark green.
  successLight: '#f0fdf4',
  successText:  '#15803d',
  warning:      '#f59e0b',
  warningLight: '#fffbeb',
  warningText:  '#92400e',
  error:        '#ef4444',
  errorLight:   '#fef2f2',
  errorText:    '#b91c1c',
};

export const FontFamily = {
  light:     'Inter_300Light',
  regular:   'Inter_400Regular',
  medium:    'Inter_500Medium',
  semibold:  'Inter_600SemiBold',
  bold:      'Inter_700Bold',
  extrabold: 'Inter_800ExtraBold',
};

export const FontSize = {
  xs:   11,
  sm:   13,
  base: 15,
  md:   16,
  lg:   18,
  xl:   20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
};

export const LineHeight = {
  tight:   1.2,
  normal:  1.5,
  relaxed: 1.65,
};

export const Spacing = {
  1:  4,
  2:  8,
  3:  12,
  4:  16,
  5:  20,
  6:  24,
  8:  32,
  10: 40,
  12: 48,
  16: 64,
};

export const Radius = {
  sm:   6,
  md:   10,
  lg:   14,
  xl:   20,
  full: 9999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 0, // Flat on android
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
};
