import React from 'react';
import {
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import { colors, spacing, typography } from '@/theme/tokens';

export interface SectionHeaderProps {
    /** Section title (rendered as the bold left-side heading). */
    title: string;
    /** Optional right-side action label. Omit to hide the link. */
    actionLabel?: string;
    /** Press handler for the right-side action. */
    onAction?: () => void;
    /** Extra style overrides merged after the base row style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * Row with a bold heading on the left and an optional link-style action on
 * the right. Mirrors the `.section-h` primitive (`h3` + `a`) from the mockup.
 */
export function SectionHeader({
    title,
    actionLabel,
    onAction,
    style,
}: SectionHeaderProps): React.JSX.Element {
    return (
        <View style={[styles.row, style]}>
            <Text style={styles.title}>{title}</Text>
            {actionLabel ? (
                <TouchableOpacity onPress={onAction}>
                    <Text style={styles.action}>{actionLabel}</Text>
                </TouchableOpacity>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    title: {
        fontSize: typography.sizes.lg,
        fontWeight: typography.weights.bold,
        color: colors.ink,
    },
    action: {
        fontSize: typography.sizes.sm,
        fontWeight: typography.weights.semibold,
        color: colors.indigo,
    },
});

export default SectionHeader;
