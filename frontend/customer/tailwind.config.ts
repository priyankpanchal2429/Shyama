import type { Config } from 'tailwindcss';
import { BRAND_COLORS, BRAND_TYPOGRAPHY } from '@shyama/shared';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: BRAND_COLORS.deepForestGreen,
          hover: BRAND_COLORS.deepForestGreenHover,
          muted: BRAND_COLORS.deepForestGreenMuted,
        },
        gold: {
          DEFAULT: BRAND_COLORS.warmGold,
          soft: BRAND_COLORS.warmGoldSoft,
          subtle: BRAND_COLORS.warmGoldSubtle,
          ink: BRAND_COLORS.warmGoldInk,
        },
        cream: {
          DEFAULT: BRAND_COLORS.softCream,
          elevated: BRAND_COLORS.softCreamElevated,
        },
        ink: {
          DEFAULT: BRAND_COLORS.inkPrimary,
          secondary: BRAND_COLORS.inkSecondary,
          muted: BRAND_COLORS.inkMuted,
        },
        hairline: {
          DEFAULT: BRAND_COLORS.borderSubtle,
          strong: BRAND_COLORS.borderStrong,
        },
      },
      fontFamily: {
        serif: [BRAND_TYPOGRAPHY.headingFontFamily],
        sans: [BRAND_TYPOGRAPHY.bodyFontFamily],
      },
    },
  },
  plugins: [],
};

export default config;
