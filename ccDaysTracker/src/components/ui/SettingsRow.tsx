import React from 'react';
import {
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors, radii, spacing, typography } from '@/theme/tokens';

/** Visual emphasis applied to the label and leading icon tile. */
export type SettingsRowVariant = 'default' | 'danger';

/** Background tone of the leading icon tile. */
export type SettingsRowTileTone = 'neutral' | 'brand' | 'danger';

export interface SettingsRowProps {
    /** Icon node rendered in the leading tile. */
    icon: React.ReactNode;
    /** Primary row label. */
    label: string;
    /** Optional trailing value shown before the chevron. */
    value?: string;
    /** Press handler — when provided the row becomes tappable. */
    onPress?: () => void;
    /** Show the trailing chevron. Defaults to `true`. */
    showChevron?: boolean;
    /** Hide the bottom hairline (set by `SettingsGroup` for the last row). */
    isLast?: boolean;
    /** Visual emphasis. `danger` renders a red label. Defaults to `default`. */
    variant?: SettingsRowVariant;
    /**
     * Leading icon tile background tone. Defaults to `neutral` (`surface2`).
     * `brand` uses the soft brand fill; `danger` uses the soft brand fill and
     * pairs with the `danger` variant's red label.
     */
    tileTone?: SettingsRowTileTone;
    /** Extra style overrides merged after the base row style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * Single settings row: leading neutral icon tile, flex label, optional trailing
 * value, and a chevron. Mirrors the `.group .row` primitive from the redesign
 * mockup. Rendered tappable when `onPress` is supplied.
 */
export function SettingsRow({
    icon,
    label,
    value,
    onPress,
    showChevron = true,
    isLast = false,
    variant = 'default',
    tileTone = 'neutral',
    style,
}: SettingsRowProps): React.JSX.Element {
    const content = (
        <View style={[styles.row, isLast && styles.rowLast, style]}>
            <View style={[styles.iconTile, tileToneStyles[tileTone]]}>{icon}</View>
            <Text
                style={[styles.label, variant === 'danger' && styles.labelDanger]}
                numberOfLines={1}>
                {label}
            </Text>
            {value ? (
                <Text style={styles.value} numberOfLines={1}>
                    {value}
                </Text>
            ) : null}
            {showChevron ? (
                <Ionicons name="chevron-forward" size={16} color={colors.ink3} />
            ) : null}
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
                {content}
            </TouchableOpacity>
        );
    }
    return content;
}

const ICON_TILE_SIZE = 32;

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.lg,
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.line,
    },
    rowLast: {
        borderBottomWidth: 0,
    },
    iconTile: {
        width: ICON_TILE_SIZE,
        height: ICON_TILE_SIZE,
        borderRadius: radii.sm,
        backgroundColor: colors.surface2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        flex: 1,
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.semibold,
        color: colors.ink,
    },
    labelDanger: {
        color: colors.brand,
    },
    value: {
        fontSize: typography.sizes.md,
        fontWeight: typography.weights.medium,
        color: colors.ink3,
    },
});

const tileToneStyles = StyleSheet.create({
    neutral: {
        backgroundColor: colors.surface2,
    },
    brand: {
        backgroundColor: colors.brandSoft,
    },
    danger: {
        backgroundColor: colors.brandSoft,
    },
});

export default SettingsRow;
