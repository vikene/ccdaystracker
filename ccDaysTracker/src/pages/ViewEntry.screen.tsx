import { Button, Dialog } from '@rneui/themed';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { format, parse } from 'date-fns';
import agent from '../../agent';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { Badge, Card, ScreenContainer } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type Props = {
    navigation: any;
};

type ViewEntryRouteParams = {
    params: {
        TripUniqueId: string;
    };
};

const statusBadgeVariant = (
    isPermanentResident: boolean,
    departedDate?: string
): 'pr' | 'tr' | 'open' => {
    if (!departedDate) {
        return 'open';
    }
    return isPermanentResident ? 'pr' : 'tr';
};

const statusBadgeLabel = (
    isPermanentResident: boolean,
    departedDate?: string
): string => {
    const variant = statusBadgeVariant(isPermanentResident, departedDate);
    if (variant === 'pr') {
        return 'PR';
    }
    if (variant === 'tr') {
        return 'Pre-PR';
    }
    return 'Open';
};

const labelForStatus = (isPermanentResident: boolean): string =>
    isPermanentResident ? 'Permanent resident' : 'Temporary resident';

const ViewEntryScreen = ({ navigation }: Props) => {
    const route: RouteProp<ViewEntryRouteParams, 'params'> = useRoute();
    const queryClient = useQueryClient();
    const tripUniqueId: string = route.params.TripUniqueId;

    navigation.setOptions({
        title: `Trip #${tripUniqueId.slice(0, 4)}`,
    });

    const viewTripQuery = useQuery('viewTrip', () =>
        agent.TravelLog.getTravelLog(tripUniqueId)
    );

    const deleteTripMutation = useMutation('deleteTrip', {
        mutationFn: (travelId: string) => agent.TravelLog.deleteTravelLog(travelId),
    });

    const editTravelLog = (currentTripUniqueId: string, data: any) => {
        navigation.navigate('EditEntity', {
            TripUniqueId: currentTripUniqueId,
            data,
        });
    };

    if (deleteTripMutation.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }

    if (deleteTripMutation.isError) {
        try {
            const message = JSON.parse(JSON.stringify(deleteTripMutation.error));
            const messageBody = message.response.body;
            if (
                messageBody.appStatusCode === ERROR_CODES.TravelLogNotFoundException
            ) {
                Alert.alert('Trip not found');
                deleteTripMutation.reset();
                queryClient.invalidateQueries({ queryKey: ['entityList'] });
                queryClient.invalidateQueries({ queryKey: ['eligibleDays'] });
                navigation.navigate('Home');
            }
            if (
                messageBody.appStatusCode ===
                ERROR_CODES.UnableToDeleteTravelLogException
            ) {
                Alert.alert(messageBody.message);
                deleteTripMutation.reset();
            }
        } catch {
            Alert.alert('Unknown error has occurred. Please try again later.');
            deleteTripMutation.reset();
        }
    }

    if (deleteTripMutation.isSuccess) {
        Alert.alert('Trip deleted');
        queryClient.invalidateQueries({ queryKey: ['entityList'] });
        queryClient.invalidateQueries({ queryKey: ['eligibleDays'] });
        queryClient.invalidateQueries({ queryKey: ['calendar'] });
        queryClient.invalidateQueries({ queryKey: ['insightsPace'] });
        queryClient.invalidateQueries({ queryKey: ['insightsStats'] });
        queryClient.invalidateQueries({ queryKey: ['insightsYearly'] });
        deleteTripMutation.reset();
        navigation.navigate('Home');
    }

    if (viewTripQuery.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }

    if (viewTripQuery.isError) {
        try {
            const message = JSON.parse(JSON.stringify(viewTripQuery.error));
            const messageBody = message.response.body;
            if (
                messageBody.appStatusCode === ERROR_CODES.TravelLogNotFoundException
            ) {
                Alert.alert('Trip not found');
                queryClient.invalidateQueries({ queryKey: ['entityList'] });
                queryClient.invalidateQueries({ queryKey: ['eligibleDays'] });
                navigation.navigate('Home');
            }
        } catch {
            Alert.alert('Unknown error has occurred. Please try again later.');
        }
    }

    if (!viewTripQuery.isSuccess) {
        return <View />;
    }

    const trip = viewTripQuery.data;
    const arrivalDate = parse(trip.ArrivalInCanadaDate, 'yyyy-MM-dd', new Date());
    const departureDate = trip.DepartedCanadaOnDate
        ? parse(trip.DepartedCanadaOnDate, 'yyyy-MM-dd', new Date())
        : undefined;

    return (
        <ScreenContainer contentContainerStyle={styles.screenContent}>
            <View style={styles.header}>
                <View style={styles.headerChip}>
                    <Text style={styles.headerChipText}>Trip details</Text>
                </View>
                <Text style={styles.title}>Review entry</Text>
                <Text style={styles.subtitle}>
                    Check trip details before editing or deleting.
                </Text>
            </View>

            <Card style={styles.summaryCard}>
                <View style={styles.summaryTopRow}>
                    <Text style={styles.summaryTitle}>
                        {trip.Destination ? trip.Destination : 'Trip'}
                    </Text>
                    <Badge
                        label={statusBadgeLabel(
                            trip.IsPermanentResident,
                            trip.DepartedCanadaOnDate
                        )}
                        variant={statusBadgeVariant(
                            trip.IsPermanentResident,
                            trip.DepartedCanadaOnDate
                        )}
                    />
                </View>
                <Text style={styles.summaryReason}>
                    {trip.Reason ? trip.Reason : 'No reason provided'}
                </Text>
            </Card>

            <Card style={styles.detailsCard}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Status</Text>
                    <Text style={styles.detailValue}>
                        {labelForStatus(trip.IsPermanentResident)}
                    </Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Arrived</Text>
                    <Text style={styles.detailValue}>
                        {format(arrivalDate, 'MMM dd, yyyy')}
                    </Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Departed</Text>
                    <Text style={styles.detailValue}>
                        {departureDate
                            ? format(departureDate, 'MMM dd, yyyy')
                            : 'N/A'}
                    </Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Destination</Text>
                    <Text style={styles.detailValue}>
                        {trip.Destination ? trip.Destination : 'N/A'}
                    </Text>
                </View>

                <View style={styles.separator} />

                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Reason</Text>
                    <Text style={styles.detailValue}>
                        {trip.Reason ? trip.Reason : 'N/A'}
                    </Text>
                </View>
            </Card>

            <View style={styles.actionsRow}>
                <Button
                    title="Edit trip"
                    buttonStyle={styles.editButton}
                    containerStyle={styles.actionButtonContainer}
                    titleStyle={styles.editButtonTitle}
                    onPress={() => {
                        editTravelLog(tripUniqueId, trip);
                    }}
                />

                <Button
                    title="Delete trip"
                    buttonStyle={styles.deleteButton}
                    containerStyle={styles.actionButtonContainer}
                    titleStyle={styles.deleteButtonTitle}
                    onPress={() => {
                        deleteTripMutation.mutate(tripUniqueId);
                    }}
                />
            </View>
        </ScreenContainer>
    );
};

const styles = StyleSheet.create({
    screenContent: {
        paddingHorizontal: 16,
        paddingVertical: 24,
    },
    header: {
        marginBottom: spacing.lg,
        paddingHorizontal: spacing.xs,
    },
    headerChip: {
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs / 2,
        borderRadius: radii.pill,
        backgroundColor: colors.surface2,
        borderWidth: 1,
        borderColor: colors.line,
    },
    headerChipText: {
        fontSize: typography.sizes.xs,
        color: colors.ink2,
        fontWeight: typography.weights.semibold,
        letterSpacing: 0.4,
    },
    title: {
        marginTop: spacing.sm,
        fontSize: typography.sizes['2xl'],
        color: colors.ink,
        fontWeight: typography.weights.extrabold,
    },
    subtitle: {
        marginTop: spacing.xs,
        fontSize: typography.sizes.base,
        color: colors.ink2,
    },
    summaryCard: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        marginBottom: spacing.md,
    },
    summaryTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },
    summaryTitle: {
        flex: 1,
        fontSize: typography.sizes.xl,
        color: colors.ink,
        fontWeight: typography.weights.bold,
    },
    summaryReason: {
        marginTop: spacing.sm,
        fontSize: typography.sizes.base,
        color: colors.ink2,
    },
    detailsCard: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    detailRow: {
        paddingVertical: spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: spacing.md,
    },
    detailLabel: {
        color: colors.ink3,
        fontSize: typography.sizes.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.7,
        fontWeight: typography.weights.bold,
    },
    detailValue: {
        flex: 1,
        textAlign: 'right',
        color: colors.ink,
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.semibold,
    },
    separator: {
        height: 1,
        backgroundColor: colors.line,
    },
    actionsRow: {
        marginTop: spacing.xl,
        gap: spacing.sm,
    },
    actionButtonContainer: {
        width: '100%',
    },
    editButton: {
        backgroundColor: colors.ink,
        borderRadius: radii.pill,
        paddingVertical: 12,
    },
    editButtonTitle: {
        fontWeight: typography.weights.bold,
        letterSpacing: 0.3,
    },
    deleteButton: {
        backgroundColor: colors.brand,
        borderRadius: radii.pill,
        paddingVertical: 12,
    },
    deleteButtonTitle: {
        fontWeight: typography.weights.bold,
        letterSpacing: 0.3,
    },
});

export default ViewEntryScreen;
