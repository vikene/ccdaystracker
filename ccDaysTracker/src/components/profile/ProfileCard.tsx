import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { format, parse } from 'date-fns';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { useUserInfo } from '@/hooks/useUserInfo';
import { initialsFromName } from '@/components/dashboard/GreetingHeader';
import { Badge, Card } from '@/components/ui';

export interface ProfileCardProps {
    /** Extra style overrides merged after the base card style. */
    style?: StyleProp<ViewStyle>;
    /** Optional navigation object used to navigate to 'EditProfile'. */
    navigation?: { navigate: (screen: string) => void };
    /** Optional callback when the card is pressed. Defaults to navigating to 'EditProfile'. */
    onPress?: () => void;
}

const AVATAR_SIZE = 56;

/**
 * Builds the PR badge label from an ISO date (YYYY-MM-DD), e.g.
 * `Permanent Resident · since Mar 2024`. Returns null when the date is missing
 * or cannot be parsed, signalling the pre-PR fallback.
 */
export const prBadgeLabel = (prGrantedOn?: string | null): string | null => {
    if (!prGrantedOn) {
        return null;
    }
    const parsed = parse(prGrantedOn, 'yyyy-MM-dd', new Date());
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }
    return `Permanent Resident · since ${format(parsed, 'MMM yyyy')}`;
};

function Avatar({ initials }: { initials: string }): React.JSX.Element {
    return (
        <View style={styles.avatar}>
            <Svg
                style={StyleSheet.absoluteFill}
                width={AVATAR_SIZE}
                height={AVATAR_SIZE}>
                <Defs>
                    <LinearGradient id="profileAvatarGradient" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0%" stopColor={colors.brandSoft} />
                        <Stop offset="100%" stopColor="#fecaca" />
                    </LinearGradient>
                </Defs>
                <Rect
                    x="0"
                    y="0"
                    width={AVATAR_SIZE}
                    height={AVATAR_SIZE}
                    fill="url(#profileAvatarGradient)"
                />
            </Svg>
            <Text style={styles.avatarText}>{initials}</Text>
        </View>
    );
}

/**
 * Profile screen header card: large initials avatar, name, email, and a status
 * badge. Residency status determines the badge; a valid PR date adds the
 * optional `since {MMM yyyy}` text. Pressing the card opens the profile editor.
 */
export function ProfileCard({
    style,
    navigation,
    onPress,
}: ProfileCardProps): React.JSX.Element {
    const userQuery = useUserInfo();

    const fullName = userQuery.data?.fullName ?? '';
    const email = userQuery.data?.email ?? '';
    const initials = initialsFromName(fullName);
    const badgeLabel = userQuery.data?.IsPermanentResident
        ? prBadgeLabel(userQuery.data.PrGrantedOn) ?? 'Permanent Resident'
        : null;

    const handlePress = () => {
        if (onPress) {
            onPress();
        } else if (navigation) {
            navigation.navigate('EditProfile');
        }
    };

    return (
        <Pressable
            onPress={handlePress}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={({ pressed }) => [style, pressed && styles.cardPressed]}>
            <Card style={styles.card}>
                <Avatar initials={initials} />
                <View style={styles.body}>
                    <Text style={styles.name} numberOfLines={1}>
                        {fullName}
                    </Text>
                    <Text style={styles.email} numberOfLines={1}>
                        {email}
                    </Text>
                    {badgeLabel ? (
                        <Badge variant="pr" label={badgeLabel} style={styles.badge} />
                    ) : (
                        <Badge variant="tr" label="Pre-PR" style={styles.badge} />
                    )}
                </View>
                <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={colors.ink3}
                    style={styles.chevron}
                />
            </Card>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    cardPressed: {
        opacity: 0.85,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.lg,
    },
    avatar: {
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
        borderRadius: radii.xl,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarText: {
        fontSize: typography.sizes['2xl'],
        fontWeight: typography.weights.bold,
        color: colors.brandInk,
    },
    body: {
        flex: 1,
    },
    name: {
        fontSize: typography.sizes.xl,
        fontWeight: typography.weights.bold,
        color: colors.ink,
    },
    email: {
        marginTop: 2,
        fontSize: typography.sizes.sm,
        color: colors.ink2,
    },
    badge: {
        marginTop: spacing.sm,
    },
    chevron: {
        marginLeft: spacing.xs,
    },
});

export default ProfileCard;
