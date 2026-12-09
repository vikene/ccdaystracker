import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors, radii, shadows, typography } from '@/theme/tokens';
import { useUserInfo } from '@/hooks/useUserInfo';
import { CountryFlagIcon } from './CountryFlagIcon';

export interface GreetingHeaderProps {
    /**
     * Override the current hour (0–23) used to pick the greeting word. Defaults
     * to the local time. Exposed primarily for testing.
     */
    hour?: number;
    /** Extra style overrides merged after the base container style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * Returns the time-of-day greeting for a given local hour (0–23):
 * morning (< 12), afternoon (12–16), evening (>= 17).
 */
export const greetingForHour = (hour: number): string => {
    if (hour < 12) {
        return 'Good morning,';
    }
    if (hour < 17) {
        return 'Good afternoon,';
    }
    return 'Good evening,';
};

/**
 * Builds avatar initials from a full name: first letter of the first word plus
 * first letter of the last word (e.g. `Vigneash Sundararajan` -> `VS`). A
 * single-word name yields one letter; an empty name yields an empty string.
 */
export const initialsFromName = (fullName: string): string => {
    const words = (fullName ?? '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return '';
    }
    const first = words[0][0];
    const last = words[words.length - 1][0];
    return (words.length === 1 ? first : `${first}${last}`).toUpperCase();
};

const firstNameFrom = (fullName: string): string => {
    const trimmed = (fullName ?? '').trim();
    return trimmed.split(/\s+/)[0] ?? '';
};

const AVATAR_SIZE = 38;

function Avatar({ initials }: { initials: string }): React.JSX.Element {
    return (
        <View style={styles.avatar}>
            <Svg
                style={StyleSheet.absoluteFill}
                width={AVATAR_SIZE}
                height={AVATAR_SIZE}>
                <Defs>
                    <LinearGradient id="avatarGradient" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0%" stopColor={colors.brandSoft} />
                        <Stop offset="100%" stopColor="#fecaca" />
                    </LinearGradient>
                </Defs>
                <Rect
                    x="0"
                    y="0"
                    width={AVATAR_SIZE}
                    height={AVATAR_SIZE}
                    fill="url(#avatarGradient)"
                />
            </Svg>
            <Text style={styles.avatarText}>{initials}</Text>
        </View>
    );
}

function Skeleton(): React.JSX.Element {
    return (
        <View style={styles.container}>
            <View>
                <View style={[styles.skeletonBar, styles.skeletonGreeting]} />
                <View style={[styles.skeletonBar, styles.skeletonName]} />
            </View>
            <View style={[styles.avatar, styles.skeletonCircle]} />
        </View>
    );
}

/**
 * Dashboard greeting header: a time-of-day greeting, the user's first name with
 * a Canada flag icon, and an initials avatar. Mirrors the `.greeting` primitive
 * from the redesign mockup. Renders a skeleton while the user query is pending.
 */
export function GreetingHeader({
    hour = new Date().getHours(),
    style,
}: GreetingHeaderProps): React.JSX.Element {
    const userQuery = useUserInfo();

    if (userQuery.isLoading) {
        return <Skeleton />;
    }

    const fullName = userQuery.data?.fullName ?? '';
    const firstName = firstNameFrom(fullName);
    const initials = initialsFromName(fullName);

    return (
        <View style={[styles.container, style]}>
            <View>
                <Text style={styles.greeting}>{greetingForHour(hour)}</Text>
                <View style={styles.nameRow}>
                    <Text style={styles.name}>{firstName}</Text>
                    <CountryFlagIcon code="CA" width={20} height={14} />
                </View>
            </View>
            <Avatar initials={initials} />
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
    greeting: {
        fontSize: typography.sizes.md,
        fontWeight: typography.weights.semibold,
        letterSpacing: 0.26,
        color: colors.ink3,
    },
    name: {
        fontSize: typography.sizes['2xl'],
        fontWeight: typography.weights.bold,
        color: colors.ink,
    },
    nameRow: {
        marginTop: 2,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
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
    avatarText: {
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.bold,
        color: colors.brandInk,
    },
    skeletonBar: {
        backgroundColor: colors.line,
        borderRadius: radii.sm,
    },
    skeletonGreeting: {
        width: 96,
        height: 12,
    },
    skeletonName: {
        width: 140,
        height: 18,
        marginTop: 6,
    },
    skeletonCircle: {
        backgroundColor: colors.line,
    },
});

export default GreetingHeader;
