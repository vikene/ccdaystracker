/**
 * Design tokens — single typed source of truth.
 *
 * Every value here maps 1:1 to a CSS custom property in
 * `.mockup/redesign.html` (`:root` block). This is the ONLY file under
 * `src/theme/` permitted to contain hard-coded literals; all other code
 * (including the ThemeProvider) must consume these tokens.
 */

export const colors = {
    // Surfaces & ink
    bg: '#f3f4f8', // --bg
    surface: '#ffffff', // --surface
    surface2: '#f7f7fb', // --surface-2
    ink: '#0f172a', // --ink
    summaryEnd: '#1e293b',
    ink2: '#475569', // --ink-2
    ink3: '#94a3b8', // --ink-3
    line: '#e6e8ef', // --line

    // Brand
    brand: '#d8232a', // --brand (maple red)
    brandInk: '#8a1418', // --brand-ink
    brandSoft: '#fde8e9', // --brand-soft

    // Accents / status
    accent: '#0f766e', // --accent (teal)
    warn: '#b45309', // --warn
    success: '#16a34a', // --success
    indigo: '#4f46e5', // --indigo
    heatmapTravel: '#c7d2fe',
    heatmapOut: '#e5e7eb',

    // Pace card dark hero gradient
    paceStart: '#1e1b4b',
    paceEnd: '#4338ca',

    // Insights header avatar mint
    mintSoft: '#dcfce7',
    mintEnd: '#bbf7d0',
    mintInk: '#065f46',

    // Yearly bar chart segments
    chartPr: '#0f766e',
    chartPrePr: '#f59e0b',

    // Neutral track (progress-bar background) — mockup `.barbg`
    track: '#eef0f5',

    // Translucent bottom-nav surface — mockup `.nav` background
    navSurface: 'rgba(255, 255, 255, 0.92)',
} as const;

/**
 * Soft tint backgrounds — translucent fills used behind badges and icon
 * tiles. They mirror the `rgba(...)` values from the mockup
 * (`.badge.pr/.tr/.open`, `.stat-card .ico`) and pair with the matching
 * `colors` accent for foreground ink.
 */
export const tints = {
    accent: 'rgba(15, 118, 110, 0.10)', // teal — .badge.pr / .stat-card.pr .ico
    warn: 'rgba(180, 83, 9, 0.12)', // amber — .badge.tr / .stat-card.tr .ico
    indigo: 'rgba(79, 70, 229, 0.12)', // indigo — .badge.open
    brand: 'rgba(216, 35, 42, 0.10)', // brand red — .stat-tile.streak .ico-sm
} as const;

/**
 * Shadows — the mockup defines these as CSS `box-shadow` strings, which have
 * no direct React Native equivalent. They are modelled as structured objects
 * so consumers can spread them into styles while staying token-driven.
 *
 * --shadow-1: 0 1px 2px rgba(15,23,42,.06), 0 1px 1px rgba(15,23,42,.04)
 * --shadow-2: 0 8px 24px rgba(15,23,42,.08)
 */
export const shadows = {
    shadow1: {
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 2,
        elevation: 1,
    },
    shadow2: {
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
        elevation: 8,
    },
} as const;

/** Spacing step scale (px). */
export const spacing = {
    heatmapGap: 3,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 14,
    xl: 16,
    xxl: 18,
    xxxl: 22,
} as const;

/** Corner radii (px). */
export const radii = {
    heatmap: 3,
    sm: 10,
    md: 12,
    lg: 14,
    xl: 16,
    xxl: 18,
    xxxl: 20,
    pace: 22,
    pill: 24,
} as const;

/** Type scale: font sizes (px) and weights. */
export const typography = {
    sizes: {
        xs: 11,
        sm: 12,
        md: 13,
        base: 14,
        lg: 15,
        xl: 16,
        '2xl': 20,
        '3xl': 22,
        '4xl': 24,
        '5xl': 26,
        '6xl': 30,
    },
    weights: {
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
        extrabold: '800',
    },
} as const;

export type Colors = typeof colors;
export type Tints = typeof tints;
export type Shadows = typeof shadows;
export type Spacing = typeof spacing;
export type Radii = typeof radii;
export type Typography = typeof typography;
