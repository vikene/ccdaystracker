/**
 * @format
 */

import { buildTabScreenOptions, NAV_BAR_HEIGHT, NAV_ICON_SIZE } from '@/pages/tabBarOptions';
import { colors } from '@/theme';

describe('buildTabScreenOptions', () => {
    it('matches the mockup tab bar styling (no inset)', () => {
        expect(buildTabScreenOptions(0)).toMatchSnapshot();
    });

    it('adds the bottom safe-area inset to height and padding', () => {
        const inset = 34;
        const options = buildTabScreenOptions(inset);
        const tabBarStyle = options.tabBarStyle as Record<string, unknown>;

        expect(tabBarStyle.height).toBe(NAV_BAR_HEIGHT + inset);
        expect(tabBarStyle.paddingBottom).toBe(inset);
    });

    it('uses brand and ink3 tokens for active/inactive tints', () => {
        const options = buildTabScreenOptions(0);

        expect(options.tabBarActiveTintColor).toBe(colors.brand);
        expect(options.tabBarInactiveTintColor).toBe(colors.ink3);
    });

    it('exposes the mockup icon size', () => {
        expect(NAV_ICON_SIZE).toBe(22);
    });
});
