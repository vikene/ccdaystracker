import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { radii, tints } from '@/theme/tokens';

/** Tint background variants matching the mockup icon tiles. */
export type IconTileTint = 'accent' | 'warn' | 'indigo' | 'brand';

/** Supported square sizes (px). */
export type IconTileSize = 28 | 32;

export interface IconTileProps {
    /** Icon node rendered centred inside the tile. */
    children?: React.ReactNode;
    /** Coloured tint background. Defaults to `accent` (teal). */
    tint?: IconTileTint;
    /** Square edge length. Defaults to `28`. */
    size?: IconTileSize;
    /** Extra style overrides merged after the base tile style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * Rounded square with a soft tinted background used to frame an icon.
 * Mirrors the `.stat-card .ico` primitive from the mockup.
 */
export function IconTile({
    children,
    tint = 'accent',
    size = 28,
    style,
}: IconTileProps): React.JSX.Element {
    return (
        <View
            style={[
                styles.tile,
                { width: size, height: size, backgroundColor: tints[tint] },
                style,
            ]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    tile: {
        borderRadius: radii.sm,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default IconTile;
