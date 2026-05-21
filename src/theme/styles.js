import { StyleSheet } from 'react-native';
import { Colors, FontFamily, FontSize, Spacing, Radius, Shadow } from './tokens';

// ─── Global Reusable Styles ───────────────────────────────────────────────────
// Import from here in every screen/component.
// Never redefine these patterns inline.

const styles = StyleSheet.create({

  // ── Screen Layout ────────────────────────────────────────────────────────
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing[4],
    paddingTop: Spacing[4],
    paddingBottom: Spacing[16],
  },

  // ── Typography ───────────────────────────────────────────────────────────
  h1: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  h2: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.4,
    lineHeight: 30,
  },
  h3: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: Spacing[3],
  },
  bodyLarge: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 26,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    lineHeight: 20,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing[1],
  },
  caption: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },

  // ── Cards ────────────────────────────────────────────────────────────────
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing[4],
    borderWidth: 1,
    borderColor: Colors.gray100,
    ...Shadow.md,
  },
  cardFlat: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing[4],
    borderWidth: 1,
    borderColor: Colors.border,
  },

  // ── Buttons ──────────────────────────────────────────────────────────────
  buttonPrimary: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: Spacing[6],
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimaryText: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.base,
    color: Colors.white,
    letterSpacing: 0.1,
  },
  buttonSecondary: {
    backgroundColor: Colors.primaryLight,
    paddingVertical: 13,
    paddingHorizontal: Spacing[6],
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondaryText: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    paddingVertical: 13,
    paddingHorizontal: Spacing[6],
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonOutlineText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  buttonDanger: {
    backgroundColor: Colors.errorLight,
    paddingVertical: 13,
    paddingHorizontal: Spacing[6],
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#fecaca',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDangerText: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.base,
    color: Colors.error,
  },
  buttonFull: {
    width: '100%',
  },

  // ── Inputs ───────────────────────────────────────────────────────────────
  inputContainer: {
    marginBottom: Spacing[4],
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingVertical: 13,
    paddingHorizontal: Spacing[4],
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
  },
  inputFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.brand50,
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorLight,
  },
  inputLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  inputHelper: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 4,
  },
  inputErrorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.error,
    marginTop: 4,
  },

  // ── Badges / Chips ───────────────────────────────────────────────────────
  chip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  chipDefault:     { backgroundColor: Colors.gray100 },
  chipDefaultText: { color: Colors.gray700 },
  chipPrimary:     { backgroundColor: Colors.primaryLight, borderWidth: 1, borderColor: Colors.primaryBorder },
  chipPrimaryText: { color: Colors.primaryText },
  chipSuccess:     { backgroundColor: Colors.successLight },
  chipSuccessText: { color: Colors.successText },
  chipWarning:     { backgroundColor: Colors.warningLight },
  chipWarningText: { color: Colors.warningText },
  chipError:       { backgroundColor: Colors.errorLight },
  chipErrorText:   { color: Colors.errorText },

  // ── Dividers ─────────────────────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing[4],
  },

  // ── List Items ───────────────────────────────────────────────────────────
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing[3],
  },

  // ── Avatars ──────────────────────────────────────────────────────────────
  avatarSm: { width: 32,  height: 32,  borderRadius: 16 },
  avatarMd: { width: 44,  height: 44,  borderRadius: 22 },
  avatarLg: { width: 60,  height: 60,  borderRadius: 30 },
  avatarXl: { width: 80,  height: 80,  borderRadius: 40 },

  // ── Book Images ──────────────────────────────────────────────────────────
  bookCoverThumb: { width: 72,  height: 96,  borderRadius: Radius.md },
  bookCoverMd:    { width: 120, height: 160, borderRadius: Radius.md },
  bookCoverLg:    { width: '100%', aspectRatio: 3 / 4, borderRadius: Radius.lg },

  // ── Header ───────────────────────────────────────────────────────────────
  headerStyle: {
    backgroundColor: Colors.surface,
  },
  headerTitleStyle: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },

  // ── Tab Bar ──────────────────────────────────────────────────────────────
  tabBarStyle: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 8,
    paddingTop: 6,
    height: 60,
  },
  tabBarLabelStyle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },

  // ── Empty State ──────────────────────────────────────────────────────────
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing[16],
    gap: Spacing[3],
  },
  emptyStateTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
  },
  emptyStateBody: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: Spacing[8],
  },

  // ── Row utilities ────────────────────────────────────────────────────────
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

export default styles;
