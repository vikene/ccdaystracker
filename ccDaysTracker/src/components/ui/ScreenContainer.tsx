import React from 'react';
import { ScrollView, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import type { ScrollViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { SafeAreaViewProps } from 'react-native-safe-area-context';
import { colors, spacing } from '@/theme/tokens';

export interface ScreenContainerProps {
    /** Screen body, rendered inside a scrollable area. */
    children?: React.ReactNode;
    /** Extra style overrides for the scroll content container. */
    contentContainerStyle?: StyleProp<ViewStyle>;
    /** Disable scrolling when the screen content is fixed height. */
    scrollable?: boolean;
    /** Pull-to-refresh control for the scrollable body. */
    refreshControl?: ScrollViewProps['refreshControl'];
    /** Tab screens omit the bottom edge because the navigator handles it. */
    edges?: SafeAreaViewProps['edges'];
}

/**
 * Screen wrapper: a themed `SafeAreaView` with a scrollable body. Mirrors the
 * `.screen` + `.scroll` layout from the mockup, built from design tokens.
 */
export function ScreenContainer({
    children,
    contentContainerStyle,
    scrollable = true,
    refreshControl,
    edges,
}: ScreenContainerProps): React.JSX.Element {
    return (
        <SafeAreaView style={styles.safeArea} edges={edges}>
            {scrollable ? (
                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={[
                        styles.content,
                        contentContainerStyle,
                    ]}
                    refreshControl={refreshControl}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}>
                    {children}
                </ScrollView>
            ) : (
                children
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: colors.bg,
    },
    scroll: {
        flex: 1,
    },
    content: {
        paddingHorizontal: spacing.xxl,
        paddingTop: spacing.xs,
        paddingBottom: spacing.xxxl,
    },
});

export default ScreenContainer;
