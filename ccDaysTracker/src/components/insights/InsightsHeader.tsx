import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { colors, shadows, typography } from '@/theme/tokens';

export interface InsightsHeaderProps {
    /** Extra style overrides merged after the base container style. */
    style?: StyleProp<ViewStyle>;
}

const AVATAR_SIZE = 38;

/**
 * Insights header: page title ('Insights'), section subtitle ('Trends & forecasts'),
 * and a chart emoji avatar badge with a soft mint gradient.
 * Mirrors the mockup `.greeting` primitive on the Insights tab.
 */
export function InsightsHeader({ style }: InsightsHeaderProps): React.JSX.Element {
    return (
        <View style={[styles.container, style]}>
            <View>
                <Text style={styles.title}>Insights</Text>
                <Text style={styles.subtitle}>Trends & forecasts</Text>
            </View>
            <View style={styles.avatar}>
                <Svg
                    style={StyleSheet.absoluteFill}
                    width={AVATAR_SIZE}
                    height={AVATAR_SIZE}>
                    <Defs>
                        <LinearGradient id="insightsAvatarGradient" x1="0" y1="0" x2="1" y2="1">
                            <Stop offset="0%" stopColor={colors.mintSoft} />
                            <Stop offset="100%" stopColor={colors.mintEnd} />
                        </LinearGradient>
                    </Defs>
                    <Rect
                        x="0"
                        y="0"
                        width={AVATAR_SIZE}
                        height={AVATAR_SIZE}
                        fill="url(#insightsAvatarGradient)"
                    />
                </Svg>
                <MaterialCommunityIcons
                    name="chart-bar"
                    size={20}
                    color={colors.ink}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 6,
        paddingHorizontal: 4,
        paddingBottom: 14,
    },
    title: {
        fontSize: typography.sizes['3xl'],
        fontWeight: typography.weights.bold,
        color: colors.ink,
    },
    subtitle: {
        marginTop: 2,
        fontSize: typography.sizes.md,
        fontWeight: typography.weights.semibold,
        letterSpacing: 0.26,
        color: colors.ink3,
    },
    avatar: {
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
        borderRadius: AVATAR_SIZE / 2,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        ...shadows.shadow1,
    },
});

export default InsightsHeader;
