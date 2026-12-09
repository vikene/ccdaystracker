import React from 'react';
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Dialog } from '@rneui/base';
import { useQuery } from 'react-query';
import { format, parse } from 'date-fns';
import agent from '../../../agent';
import { ERROR_CODES } from '@/ErrorCodes/errorCodes';
import { Badge, Card, SectionHeader } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { CountryFlagIcon, type FlagCode } from './CountryFlagIcon';

export type TravelLogEvent = {
    TripUniqueId: string;
    Destination?: string;
    ReasonForTravel?: string;
    ArrivalInCanadaDate: string;
    DepartedCanadaOnDate?: string;
    Days: number;
    IsPermanentResident: boolean;
};

export type RecentTripsListProps = {
    navigation: any;
    setHasTokenExpired?: () => void;
    limit?: number;
    showHeader?: boolean;
    onPressSeeAll?: () => void;
};

export const destinationToFlag = (destination?: string): FlagCode => {
    const value = (destination ?? '').trim().toLowerCase();
    if (value === 'canada') {
        return 'CA';
    }
    if (value === 'usa' || value === 'us' || value === 'united states') {
        return 'US';
    }
    if (value === 'india') {
        return 'IN';
    }
    if (value === 'italy') {
        return 'IT';
    }
    if (value === 'mexico') {
        return 'MX';
    }
    if (value === 'uk' || value === 'united kingdom') {
        return 'UK';
    }
    return 'OTHER';
};

export const tripBadgeVariant = (trip: TravelLogEvent): 'pr' | 'tr' | 'open' => {
    if (!trip.DepartedCanadaOnDate) {
        return 'open';
    }
    return trip.IsPermanentResident ? 'pr' : 'tr';
};

export const tripBadgeLabel = (trip: TravelLogEvent): string => {
    const variant = tripBadgeVariant(trip);
    if (variant === 'pr') {
        return 'PR';
    }
    if (variant === 'tr') {
        return 'Pre-PR';
    }
    return 'Open';
};

export const tripTitle = (trip: TravelLogEvent): string => {
    if (!trip.DepartedCanadaOnDate) {
        return 'Currently inside Canada';
    }
    const destination = (trip.Destination ?? '').trim() || 'Trip';
    const reason = (trip.ReasonForTravel ?? '').trim();
    return reason ? `${destination} · ${reason}` : destination;
};

export const tripSubtitle = (trip: TravelLogEvent): string => {
    const arrival = parse(trip.ArrivalInCanadaDate, 'yyyy-MM-dd', new Date());
    if (!trip.DepartedCanadaOnDate) {
        return `Since ${format(arrival, 'MMM d, yyyy')}`;
    }
    const departed = parse(trip.DepartedCanadaOnDate, 'yyyy-MM-dd', new Date());
    return `${format(arrival, 'MMM d')} → ${format(departed, 'MMM d, yyyy')}`;
};

const toSortTimestamp = (trip: TravelLogEvent): number => {
    // Use the most recent known boundary of the trip so open trips naturally
    // bubble to the top when they started most recently.
    const departed = trip.DepartedCanadaOnDate
        ? parse(trip.DepartedCanadaOnDate, 'yyyy-MM-dd', new Date())
        : undefined;
    const arrival = parse(trip.ArrivalInCanadaDate, 'yyyy-MM-dd', new Date());
    return (departed ?? arrival).getTime();
};

export const sortTripsDesc = (events: TravelLogEvent[]): TravelLogEvent[] =>
    [...events].sort((a, b) => toSortTimestamp(b) - toSortTimestamp(a));

export type RecentTripRowProps = {
    trip: TravelLogEvent;
    onPress: (tripUniqueId: string) => void;
};

export function RecentTripRow({ trip, onPress }: RecentTripRowProps): React.JSX.Element {
    return (
        <Pressable
            accessibilityRole="button"
            onPress={() => onPress(trip.TripUniqueId)}>
            <Card style={styles.rowCard}>
                <View style={styles.flagTile}>
                    <CountryFlagIcon code={destinationToFlag(trip.Destination)} />
                </View>
                <View style={styles.meta}>
                    <Text numberOfLines={1} style={styles.title}>
                        {tripTitle(trip)}
                    </Text>
                    <Text numberOfLines={1} style={styles.subtitle}>
                        {tripSubtitle(trip)}
                    </Text>
                </View>
                <View style={styles.right}>
                    <Text style={styles.days}>
                        {trip.Days}
                        <Text style={styles.daysUnit}>d</Text>
                    </Text>
                    <Badge label={tripBadgeLabel(trip)} variant={tripBadgeVariant(trip)} />
                </View>
            </Card>
        </Pressable>
    );
}

export function RecentTripsList({
    navigation,
    setHasTokenExpired,
    limit = 4,
    showHeader = true,
    onPressSeeAll,
}: RecentTripsListProps): React.JSX.Element {
    const entityListQuery = useQuery('entityList', () => agent.TravelLog.getTravelLogs());

    const onUnauthorized = () => {
        if (setHasTokenExpired) {
            setHasTokenExpired();
            return;
        }
        navigation.navigate('Login');
    };

    if (entityListQuery.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }

    if (entityListQuery.isError) {
        try {
            const message = JSON.parse(JSON.stringify(entityListQuery.error));
            const messageBody = message.response.body;
            if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                onUnauthorized();
            }
            if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                onUnauthorized();
            }
            if (
                messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException ||
                messageBody.appStatusCode === ERROR_CODES.NotBeforeException
            ) {
                onUnauthorized();
            }
        } catch {
            Alert.alert('Error, unable to reach server. Try again later.');
        }
    }

    if (!entityListQuery.isSuccess) {
        return <View />;
    }

    const data = JSON.parse(JSON.stringify(entityListQuery.data));
    const events: TravelLogEvent[] = data.Events ?? [];
    const sortedEvents = sortTripsDesc(events);
    const rows = limit > 0 ? sortedEvents.slice(0, limit) : sortedEvents;

    const onEntityItemPress = (tripUniqueId: string) => {
        navigation.navigate('ViewEntry', { TripUniqueId: tripUniqueId });
    };

    return (
        <View style={styles.container}>
            {showHeader ? (
                <SectionHeader
                    title="Recent trips"
                    actionLabel={onPressSeeAll ? 'See all' : undefined}
                    onAction={onPressSeeAll}
                    style={styles.header}
                />
            ) : null}

            <View style={styles.list}>
                {rows.map((item) => (
                    <RecentTripRow
                        key={item.TripUniqueId}
                        trip={item}
                        onPress={onEntityItemPress}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 8,
    },
    header: {
        marginHorizontal: 4,
        marginTop: 22,
        marginBottom: 10,
    },
    list: {
        gap: 10,
    },
    rowCard: {
        padding: 14,
        borderRadius: radii.xl,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    flagTile: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: colors.surface2,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    meta: {
        flex: 1,
        minWidth: 0,
    },
    title: {
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.bold,
        color: colors.ink,
    },
    subtitle: {
        marginTop: 2,
        fontSize: typography.sizes.sm,
        color: colors.ink2,
    },
    right: {
        alignItems: 'flex-end',
        gap: spacing.xs,
    },
    days: {
        fontSize: typography.sizes.xl,
        fontWeight: typography.weights.extrabold,
        color: colors.ink,
    },
    daysUnit: {
        fontSize: typography.sizes.xs,
        color: colors.ink3,
        fontWeight: typography.weights.bold,
    },
});

export default RecentTripsList;