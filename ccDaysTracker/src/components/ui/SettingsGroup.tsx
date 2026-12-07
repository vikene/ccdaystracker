import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radii, shadows } from '@/theme/tokens';
import { SettingsRow } from './SettingsRow';

export interface SettingsGroupProps {
    /** Row children, typically `SettingsRow` elements. */
    children?: React.ReactNode;
    /** Extra style overrides merged after the base container style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * Rounded white container that frames a stack of `SettingsRow`s. Mirrors the
 * `.group` primitive from the redesign mockup. The trailing hairline of the
 * last `SettingsRow` child is removed automatically.
 */
export function SettingsGroup({
    children,
    style,
}: SettingsGroupProps): React.JSX.Element {
    const items = React.Children.toArray(children);
    const lastIndex = items.length - 1;

    return (
        <View style={[styles.group, style]}>
            {items.map((child, index) => {
                if (index === lastIndex && React.isValidElement(child) && child.type === SettingsRow) {
                    return React.cloneElement(
                        child as React.ReactElement<{ isLast?: boolean }>,
                        { isLast: true },
                    );
                }
                return child;
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    group: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: radii.xxl,
        overflow: 'hidden',
        ...shadows.shadow1,
    },
});

export default SettingsGroup;
