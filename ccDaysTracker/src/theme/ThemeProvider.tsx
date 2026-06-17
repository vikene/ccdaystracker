import React from 'react';
import { createTheme, ThemeProvider } from '@rneui/themed';
import { colors } from './tokens';

/**
 * App-wide RNE UI theme built entirely from design tokens (no hard-coded
 * literals live here — they belong in `tokens.ts`).
 *
 * Overrides are intentionally conservative so existing screens render
 * unchanged: we only map brand/status colours onto RNE UI's semantic slots.
 */
export const theme = createTheme({
    lightColors: {
        primary: colors.brand,
        secondary: colors.accent,
        success: colors.success,
        warning: colors.warn,
        error: colors.brandInk,
        background: colors.bg,
        white: colors.surface,
        black: colors.ink,
        grey0: colors.ink,
        grey1: colors.ink2,
        grey2: colors.ink3,
        divider: colors.line,
    },
});

type AppThemeProviderProps = {
    children: React.ReactNode;
};

/**
 * Wraps the RNE UI `ThemeProvider` with the app theme. Place at the root so
 * every `@rneui/themed` component (`Button`, `Input`, `Dialog`, …) defaults to
 * brand colours.
 */
export function AppThemeProvider({
    children,
}: AppThemeProviderProps): React.JSX.Element {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}

export default AppThemeProvider;
