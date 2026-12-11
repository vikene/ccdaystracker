import { Button, Dialog, Input, Switch } from '@rneui/themed';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { useMutation, useQueryClient } from 'react-query';
import agent from '../../agent';
import { ArrivalLogDto } from '../DTOs/incoming/arrivalLog.dto';
import type { UserInfoDto } from '../DTOs/incoming/userInfo.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useUserInfo } from '@/hooks/useUserInfo';
import { Card, ScreenContainer } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type Props = {
    navigation: any;
};

const formatDate = (dateValue: Date) =>
    dateValue.getFullYear() +
    '-' +
    ('0' + (dateValue.getMonth() + 1)).slice(-2) +
    '-' +
    ('0' + dateValue.getDate()).slice(-2);

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const deriveArrivalPrStatus = (
    arrivalDateIso: string,
    userInfo?: UserInfoDto,
): boolean => {
    if (!userInfo?.IsPermanentResident) {
        return false;
    }
    const prGrantedOn = userInfo.PrGrantedOn;
    if (
        prGrantedOn &&
        ISO_DATE_RE.test(prGrantedOn) &&
        ISO_DATE_RE.test(arrivalDateIso)
    ) {
        return arrivalDateIso >= prGrantedOn;
    }
    return true;
};

const RecordArrivalScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const userInfoQuery = useUserInfo();
    const [dateArrived, setArrivedDate] = useState(new Date());
    const [openArrived, setArrivedOpen] = useState(false);
    const [dateValue, setDateValue] = useState(formatDate(dateArrived));
    const [manualPrOverride, setManualPrOverride] = useState<boolean | null>(
        null,
    );

    const isPermanentResident =
        manualPrOverride ?? deriveArrivalPrStatus(dateValue, userInfoQuery.data);
    const isAwaitingInitialPrStatus =
        userInfoQuery.isLoading && manualPrOverride === null;

    const handleConfirmArrived = (date: Date) => {
        setArrivedDate(date);
        setDateValue(formatDate(date));
        setArrivedOpen(false);
    };

    const handleCancelArrived = () => {
        setArrivedOpen(false);
    };

    const recordArrivalMutation = useMutation({
        mutationFn: (arrivalDate: ArrivalLogDto) =>
            agent.TravelLog.postArrivalLog(arrivalDate),
    });

    if (recordArrivalMutation.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }

    if (recordArrivalMutation.isError) {
        try {
            const message = JSON.parse(JSON.stringify(recordArrivalMutation.error));
            const messageBody = message.response.body;

            if (
                messageBody.appStatusCode ===
                ERROR_CODES.NoDepartureBetweenTwoArrivalEventException
            ) {
                Alert.alert(messageBody.message);
                recordArrivalMutation.reset();
            }
            if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                Alert.alert('Error, unauthorized. Please log in again.');
                recordArrivalMutation.reset();
                navigation.navigate('Login');
            }
            if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                Alert.alert('Error, token expired. Please log in again.');
                recordArrivalMutation.reset();
                navigation.navigate('Login');
            }
            if (
                messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException ||
                messageBody.appStatusCode === ERROR_CODES.NotBeforeException
            ) {
                Alert.alert('Error, token invalid. Please log in again.');
                recordArrivalMutation.reset();
                navigation.navigate('Login');
            }
        } catch {
            Alert.alert('Error, unable to reach server. Try again later.');
            recordArrivalMutation.reset();
        }
    }

    if (recordArrivalMutation.isSuccess) {
        Alert.alert('Arrival recorded');
        queryClient.invalidateQueries({ queryKey: ['eligibleDays'] });
        queryClient.invalidateQueries({ queryKey: ['entityList'] });
        queryClient.invalidateQueries({ queryKey: ['calendar'] });
        queryClient.invalidateQueries({ queryKey: ['insightsPace'] });
        queryClient.invalidateQueries({ queryKey: ['insightsStats'] });
        queryClient.invalidateQueries({ queryKey: ['insightsYearly'] });
        recordArrivalMutation.reset();
        navigation.navigate('Home');
    }

    const submitArrival = () => {
        if (isAwaitingInitialPrStatus) {
            return;
        }
        if (dateValue === '') {
            Alert.alert('Please enter a date');
            return;
        }

        const arrivalDate: ArrivalLogDto = {
            ArrivalInCanadaDate: dateValue,
            IsPermanentResident: isPermanentResident,
        };

        recordArrivalMutation.mutate(arrivalDate);
    };

    return (
        <ScreenContainer contentContainerStyle={styles.screenContent}>
            <View style={styles.header}>
                <View style={styles.headerChip}>
                    <Text style={styles.headerChipText}>Travel log</Text>
                </View>
                <Text style={styles.title}>Record arrival</Text>
                <Text style={styles.subtitle}>
                    Add the day you arrived in Canada.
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
                    value={dateArrived.toDateString()}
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

                <View style={styles.toggleRow}>
                    <View style={styles.toggleTextWrap}>
                        <Text style={styles.toggleTitle}>Permanent resident</Text>
                        <Text style={styles.toggleHint}>
                            Enable if you held PR status on this arrival date.
                        </Text>
                    </View>
                    <Switch
                        value={isPermanentResident}
                        onValueChange={setManualPrOverride}
                    />
                </View>
            </Card>

            <Button
                title="Record Arrival"
                buttonStyle={styles.primaryButton}
                containerStyle={styles.primaryButtonContainer}
                titleStyle={styles.primaryButtonTitle}
                disabled={isAwaitingInitialPrStatus}
                onPress={submitArrival}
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

export default RecordArrivalScreen;
