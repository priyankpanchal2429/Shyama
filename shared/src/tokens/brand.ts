/**
 * Canonical brand design tokens for Shyama Nails & Jewels.
 * Consumed by @shyama/web (Customer PWA & Admin PWA) as the single source of truth.
 *
 * NOTE ON WARM GOLD:
 * No official logo image file was present in the repository at Phase 1 setup.
 * `warmGold` is a provisional champagne-gold placeholder (#C5A059) and MUST be
 * updated once the official transparent PNG/SVG logo is added for exact sampling.
 */

export const BRAND_COLORS = {
  deepForestGreen: '#143125',
  deepForestGreenHover: '#1B4030',
  deepForestGreenMuted: '#264D3D',

  // Provisional warm gold pending exact sampling from official logo asset
  warmGold: '#C5A059',
  warmGoldSoft: '#DFC78F',
  warmGoldSubtle: '#F2E8D0',
  warmGoldInk: '#8A6B2F',

  softCream: '#F8F5EF',
  softCreamElevated: '#F3EEE4',
  white: '#FFFFFF',

  inkPrimary: '#14241C',
  inkSecondary: '#4A5A52',
  inkMuted: '#6F7D75',
  borderSubtle: '#E5DEC9',
  borderStrong: '#CFC3A6',

  statusSuccessBg: '#E6F2EC',
  statusSuccessText: '#143125',
  statusWarningBg: '#FDF5E2',
  statusWarningText: '#8A5B14',
  statusDangerBg: '#FCECEC',
  statusDangerText: '#8F2424',
  statusNeutralBg: '#EFECE4',
  statusNeutralText: '#4A5A52',
} as const;

export const BRAND_TYPOGRAPHY = {
  headingFontFamily: 'var(--font-serif), Georgia, "Times New Roman", serif',
  bodyFontFamily: 'var(--font-sans), system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  monoFontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
} as const;

export const BRAND_LAYOUT = {
  mobileNavHeightPx: 68,
  desktopHeaderHeightPx: 76,
  adminSidebarWidthPx: 264,
  maxContentWidthPx: 1280,
  minTouchTargetPx: 44,
} as const;

export const BRAND_METADATA = {
  businessName: 'Shyama Nails & Jewels',
  customerAppName: 'Shyama Nails & Jewels',
  customerAppShortName: 'Shyama',
  adminAppName: 'Shyama Admin',
  adminAppShortName: 'Shyama Admin',
  defaultLogoPath: '/brand/shyama-logo.png',
  defaultLightLogoPath: '/brand/shyama-logo-light.png',
} as const;
