import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import { colors, typography } from '../theme';

/** Mockup `.nav` bar height (px), excluding the bottom safe-area inset. */
export const NAV_BAR_HEIGHT = 76;

/** Mockup `.nav .item svg` icon size (px). */
export const NAV_ICON_SIZE = 22;

/**
 * Builds the shared `screenOptions` for the bottom tab navigator, matching the
 * mockup's `.nav` styling. Driven entirely by design tokens; the only inset
 * value is supplied by the caller so the bar respects the device safe area.
 */
export const buildTabScreenOptions = (
    bottomInset: number,
): BottomTabNavigationOptions => ({
    headerShown: false,
    tabBarActiveTintColor: colors.brand,
    tabBarInactiveTintColor: colors.ink3,
    tabBarLabelStyle: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.semibold,
    },
    tabBarStyle: {
        height: NAV_BAR_HEIGHT + bottomInset,
        paddingBottom: bottomInset,
        backgroundColor: colors.navSurface,
        borderTopWidth: 1,
        borderTopColor: colors.line,
        // Remove the platform default drop shadow (mockup `.nav` has none).
        elevation: 0,
        shadowOpacity: 0,
    },
});
