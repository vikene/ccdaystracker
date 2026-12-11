import { RouteProp, useRoute } from '@react-navigation/native';
import { Button, Dialog, Input, Switch } from '@rneui/themed';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { useMutation, useQueryClient } from 'react-query';
import { format, parse } from 'date-fns';
import agent from '../../agent';
import { UpdateTravelLogDto } from '../DTOs/incoming/updateTravelLog.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { Card, ScreenContainer } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type Props = {
    navigation: any;
};

type EditEntityRouteParams = {
    params: {
        TripUniqueId: string;
        data: any;
    };
};

const formatDate = (dateValue: Date) =>
    dateValue.getFullYear() +
    '-' +
    ('0' + (dateValue.getMonth() + 1)).slice(-2) +
    '-' +
    ('0' + dateValue.getDate()).slice(-2);

const EditEntityScreen = ({ navigation }: Props) => {
    const route: RouteProp<EditEntityRouteParams, 'params'> = useRoute();
    const queryClient = useQueryClient();

    const [dateArrived, setArrivedDate] = useState(
        parse(route.params.data.ArrivalInCanadaDate, 'yyyy-MM-dd', new Date())
    );
    const [openArrived, setArrivedOpen] = useState(false);

    const [dateDeparted, setDepartedDate] = useState<Date | null>(
        route.params.data.DepartedCanadaOnDate !== undefined
            ? parse(route.params.data.DepartedCanadaOnDate, 'yyyy-MM-dd', new Date())
            : null
    );
    const [openDeparted, setDepartedOpen] = useState(false);

    const [destination, setDestination] = useState(route.params.data.Destination ?? '');
    const [reason, setReason] = useState(route.params.data.ReasonForTravel ?? '');
    const [isPermanentResident, setIsPermanentResident] = useState(
        route.params.data.IsPermanentResident
    );
    const [tripUniqueId] = useState(route.params.TripUniqueId);

    const handleConfirmArrived = (date: Date) => {
        setArrivedDate(date);
        setArrivedOpen(false);
    };

    const handleCancelArrived = () => {
        setArrivedOpen(false);
    };

    const handleConfirmDeparted = (date: Date) => {
        setDepartedDate(date);
        setDepartedOpen(false);
    };

    const handleCancelDeparted = () => {
        setDepartedOpen(false);
    };

    const clearDepartureDate = () => {
        setDepartedDate(null);
    };

    const updateTravelLogMutation = useMutation({
        mutationFn: (updateTravelLog: UpdateTravelLogDto) =>
            agent.TravelLog.updateTravelLog(updateTravelLog.TripUniqueId, updateTravelLog),
    });

    const updateTrip = () => {
        if (!dateArrived) {
            Alert.alert('Please enter an arrival date');
            return;
        }

        if (dateDeparted && dateArrived > dateDeparted) {
            Alert.alert('Arrival date cannot be after departure date');
            return;
        }

        const trip: UpdateTravelLogDto = {
            TripUniqueId: tripUniqueId,
            ArrivedInCanadaOn: formatDate(dateArrived),
            DepartedCanadaOn: dateDeparted ? formatDate(dateDeparted) : undefined,
            Destination: destination,
            ReasonForTravel: reason,
            IsPermanentResident: isPermanentResident,
        };

        updateTravelLogMutation.mutate(trip);
    };

    if (updateTravelLogMutation.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }

    if (updateTravelLogMutation.isError) {
        try {
            const message = JSON.parse(JSON.stringify(updateTravelLogMutation.error));
            const messageBody = message.response.body;

            if (messageBody.appStatusCode === ERROR_CODES.ArrivalEventOverlapsException) {
                Alert.alert('Error, arrival event overlaps with another travel log.');
                updateTravelLogMutation.reset();
            }
            if (messageBody.appStatusCode === ERROR_CODES.DepartureEventOverlapsException) {
                Alert.alert('Error, departure event overlaps with another travel log.');
                updateTravelLogMutation.reset();
            }
            if (messageBody.appStatusCode === ERROR_CODES.UpdateTravelLogException) {
                Alert.alert('Failed to update travel log. We are working to resolve this issue.');
                updateTravelLogMutation.reset();
            }
            if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                Alert.alert('Error, unauthorized. Please log in again.');
                updateTravelLogMutation.reset();
                queryClient.invalidateQueries({ queryKey: ['authenticationState'] });
            }
            if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                Alert.alert('Error, token expired. Please log in again.');
                updateTravelLogMutation.reset();
                queryClient.invalidateQueries({ queryKey: ['authenticationState'] });
            }
            if (
                messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException ||
                messageBody.appStatusCode === ERROR_CODES.NotBeforeException
            ) {
                Alert.alert('Error, token invalid. Please log in again.');
                updateTravelLogMutation.reset();
                queryClient.invalidateQueries({ queryKey: ['authenticationState'] });
            }
            if (messageBody !== undefined) {
                Alert.alert('Unknown error has occurred. Please try again later.');
            }
        } catch {
            Alert.alert('Error, unable to reach server. Try again later.');
        } finally {
            updateTravelLogMutation.reset();
        }
    }

    if (updateTravelLogMutation.isSuccess) {
        Alert.alert('Trip updated');
        updateTravelLogMutation.reset();
        queryClient.invalidateQueries({ queryKey: ['entityList'] });
        queryClient.invalidateQueries({ queryKey: ['eligibleDays'] });
        queryClient.invalidateQueries({ queryKey: ['calendar'] });
        queryClient.invalidateQueries({ queryKey: ['insightsPace'] });
        queryClient.invalidateQueries({ queryKey: ['insightsStats'] });
        queryClient.invalidateQueries({ queryKey: ['insightsYearly'] });
        navigation.navigate('Home');
    }

    const departurePickerDate = dateDeparted ?? new Date();

    return (
        <ScreenContainer contentContainerStyle={styles.screenContent}>
            <View style={styles.header}>
                <View style={styles.headerChip}>
                    <Text style={styles.headerChipText}>Trip details</Text>
                </View>
                <Text style={styles.title}>Edit trip</Text>
                <Text style={styles.subtitle}>
                    Update dates and trip details before saving.
                </Text>
            </View>

            <Card style={styles.card}>
                <Input
                    placeholder="Select date"
                    label="Arrived in Canada"
                    onPressIn={(e) => {
                        if (typeof e.currentTarget === 'object') {
                            e.currentTarget.blur();
                        }
                        setArrivedOpen(true);
                    }}
                    value={format(dateArrived, 'MMM dd, yyyy')}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <DatePicker
                    modal
                    open={openArrived}
                    date={dateArrived}
                    onConfirm={handleConfirmArrived}
                    onCancel={handleCancelArrived}
                    mode="date"
                />

                <Input
                    placeholder="Select date"
                    label="Departed from Canada"
                    onPressIn={(e) => {
                        if (typeof e.currentTarget === 'object') {
                            e.currentTarget.blur();
                        }
                        setDepartedOpen(true);
                    }}
                    value={dateDeparted ? format(dateDeparted, 'MMM dd, yyyy') : 'Not set'}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                    rightIcon={
                        dateDeparted ? {
                            name: 'close',
                            color: colors.ink3,
                            onPress: clearDepartureDate,
                        } : undefined
                    }
                />

                <DatePicker
                    modal
                    open={openDeparted}
                    date={departurePickerDate}
                    onConfirm={handleConfirmDeparted}
                    onCancel={handleCancelDeparted}
                    mode="date"
                />

                <Input
                    placeholder="Italy"
                    label="Destination"
                    value={destination}
                    onChangeText={(text) => setDestination(text)}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <Input
                    placeholder="Touring"
                    label="Reason for travel"
                    value={reason}
                    onChangeText={(text) => setReason(text)}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <View style={styles.toggleRow}>
                    <View style={styles.toggleTextWrap}>
                        <Text style={styles.toggleTitle}>Permanent resident</Text>
                        <Text style={styles.toggleHint}>
                            Toggle if this trip should count as PR status.
                        </Text>
                    </View>
                    <Switch
                        value={isPermanentResident}
                        onValueChange={(value) => setIsPermanentResident(value)}
                    />
                </View>
            </Card>

            <Button
                title="Update Trip"
                buttonStyle={styles.primaryButton}
                containerStyle={styles.primaryButtonContainer}
                titleStyle={styles.primaryButtonTitle}
                onPress={updateTrip}
            />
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
    card: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
    },
    label: {
        color: colors.ink3,
        textTransform: 'uppercase',
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.bold,
        letterSpacing: 0.8,
    },
    inputContainer: {
        borderBottomColor: colors.line,
        borderBottomWidth: 1,
    },
    input: {
        color: colors.ink,
        fontSize: typography.sizes.base,
    },
    toggleRow: {
        marginTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.line,
        paddingTop: spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: spacing.md,
    },
    toggleTextWrap: {
        flex: 1,
    },
    toggleTitle: {
        color: colors.ink,
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.semibold,
    },
    toggleHint: {
        marginTop: 2,
        color: colors.ink2,
        fontSize: typography.sizes.sm,
    },
    primaryButtonContainer: {
        marginTop: spacing.xl,
        marginBottom: spacing.lg,
        alignSelf: 'center',
        width: '100%',
        maxWidth: 320,
    },
    primaryButton: {
        backgroundColor: colors.brand,
        borderRadius: radii.pill,
        paddingVertical: 12,
    },
    primaryButtonTitle: {
        fontWeight: typography.weights.bold,
        letterSpacing: 0.3,
    },
});

export default EditEntityScreen;
