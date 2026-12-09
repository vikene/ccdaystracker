import React from 'react';
import {
    StyleProp,
    StyleSheet,
    View,
    ViewProps,
    ViewStyle,
} from 'react-native';
import { colors, radii, shadows, spacing } from '@/theme/tokens';

export interface CardProps extends ViewProps {
    /** Card body. */
    children?: React.ReactNode;
    /** Extra style overrides merged after the base surface style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * White surface with a 1px `line` border, large radius and `shadow-1`.
 * Mirrors the `.card` primitive from the redesign mockup.
 */
export function Card({ children, style, ...rest }: CardProps): React.JSX.Element {
    return (
        <View style={[styles.card, style]} {...rest}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: radii.lg,
        padding: spacing.xl,
        ...shadows.shadow1,
    },
});

export default Card;
