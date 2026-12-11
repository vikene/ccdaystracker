import { Button, Dialog, Input } from '@rneui/themed';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { useMutation, useQueryClient } from 'react-query';
import agent from '../../agent';
import { DepartureLogDto } from '../DTOs/incoming/departureLog.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { Card, ScreenContainer } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';

const formatDate = (dateValue: Date) =>
    dateValue.getFullYear() +
    '-' +
    ('0' + (dateValue.getMonth() + 1)).slice(-2) +
    '-' +
    ('0' + dateValue.getDate()).slice(-2);

type Props = {
    navigation: any;
};

const RecordDepartureScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const [dateDeparted, setDepartedDate] = useState(new Date());
    const [openDeparted, setDepartedOpen] = useState(false);
    const [dateValue, setDateValue] = useState(formatDate(dateDeparted));
    const [destination, setDestination] = useState('');
    const [reason, setReason] = useState('');

    const handleConfirmDeparted = (date: Date) => {
        setDepartedDate(date);
        setDateValue(formatDate(date));
        setDepartedOpen(false);
    };

    const handleCancelDeparted = () => {
        setDepartedOpen(false);
    };

    const recordDepartureMutation = useMutation({
        mutationFn: (departureDate: DepartureLogDto) =>
            agent.TravelLog.postDepartureLog(departureDate),
    });

    if (recordDepartureMutation.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }

    if (recordDepartureMutation.isError) {
        try {
            const message = JSON.parse(JSON.stringify(recordDepartureMutation.error));
            const messageBody = message.response.body;

            if (
                messageBody.appStatusCode ===
                ERROR_CODES.NoArrivalBetweenTwoDepartureEventException
            ) {
                Alert.alert(messageBody.message);
                recordDepartureMutation.reset();
            }
            if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                Alert.alert('Error, unauthorized. Please log in again.');
                recordDepartureMutation.reset();
                navigation.navigate('Login');
            }
            if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                Alert.alert('Error, token expired. Please log in again.');
                recordDepartureMutation.reset();
                navigation.navigate('Login');
            }
            if (
                messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException ||
                messageBody.appStatusCode === ERROR_CODES.NotBeforeException
            ) {
                Alert.alert('Error, token invalid. Please log in again.');
                recordDepartureMutation.reset();
                navigation.navigate('Login');
            }
        } catch {
            Alert.alert('Error, unable to reach server. Try again later.');
            recordDepartureMutation.reset();
        }
    }

    if (recordDepartureMutation.isSuccess) {
        Alert.alert('Departure recorded');
        queryClient.invalidateQueries({ queryKey: ['entityList'] });
        queryClient.invalidateQueries({ queryKey: ['eligibleDays'] });
        queryClient.invalidateQueries({ queryKey: ['calendar'] });
        queryClient.invalidateQueries({ queryKey: ['insightsPace'] });
        queryClient.invalidateQueries({ queryKey: ['insightsStats'] });
        queryClient.invalidateQueries({ queryKey: ['insightsYearly'] });
        recordDepartureMutation.reset();
        navigation.navigate('Home');
    }

    const submitDeparture = () => {
        if (dateValue === '') {
            Alert.alert('Please enter a date');
            return;
        }

        const departureDate: DepartureLogDto = {
            DepartureFromCanadaDate: dateValue,
            Destination: destination,
            ReasonForTravel: reason,
        };
        recordDepartureMutation.mutate(departureDate);
    };

    return (
        <ScreenContainer contentContainerStyle={styles.screenContent}>
            <View style={styles.header}>
                <View style={styles.headerChip}>
                    <Text style={styles.headerChipText}>Travel log</Text>
                </View>
                <Text style={styles.title}>Record departure</Text>
                <Text style={styles.subtitle}>
                    Capture destination and reason for this trip.
                </Text>
            </View>

            <Card style={styles.card}>
                <Input
                    placeholder="Select date"
                    label="Departed from Canada"
                    onPressIn={(e) => {
                        if (typeof e.currentTarget === 'object') {
                            e.currentTarget.blur();
                        }
                        setDepartedOpen(true);
                    }}
                    value={dateDeparted.toDateString()}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <DatePicker
                    modal
                    open={openDeparted}
                    date={dateDeparted}
                    onConfirm={handleConfirmDeparted}
                    onCancel={handleCancelDeparted}
                    mode="date"
                />

                <Input
                    placeholder="Italy"
                    label="Destination (optional)"
                    onChangeText={(value) => setDestination(value)}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <Input
                    placeholder="Touring"
                    label="Reason for travel (optional)"
                    onChangeText={(value) => setReason(value)}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />
            </Card>

            <Button
                title="Record Departure"
                buttonStyle={styles.primaryButton}
                containerStyle={styles.primaryButtonContainer}
                titleStyle={styles.primaryButtonTitle}
                onPress={submitDeparture}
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

export default RecordDepartureScreen;
