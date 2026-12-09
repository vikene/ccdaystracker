import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Button, Dialog, Input, Switch } from '@rneui/themed';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import agent from '../../agent';
import { UserInfoDto } from '../DTOs/incoming/userInfo.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { Card, ScreenContainer } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type Props = {
    navigation: any;
};

const EditProfileScreen = ({ navigation }: Props): React.JSX.Element => {
    const queryClient = useQueryClient();
    const settingsQuery = useQuery('userInfo', () => agent.User.getCurrentUserInfo());

    const [fullName, setFullName] = useState(
        settingsQuery.isSuccess ? settingsQuery.data?.fullName ?? '' : ''
    );
    const [email, setEmail] = useState(
        settingsQuery.isSuccess ? settingsQuery.data?.email ?? '' : ''
    );
    const [isPermanentResident, setIsPermanentResident] = useState(
        settingsQuery.isSuccess ? Boolean(settingsQuery.data?.IsPermanentResident) : false
    );
    const [isThereChanges, setIsThereChanges] = useState(false);

    useEffect(() => {
        if (settingsQuery.isSuccess && settingsQuery.data) {
            setFullName(settingsQuery.data.fullName ?? '');
            setEmail(settingsQuery.data.email ?? '');
            setIsPermanentResident(Boolean(settingsQuery.data.IsPermanentResident));
        }
    }, [settingsQuery.data, settingsQuery.isSuccess]);

    const userInfoMutation = useMutation({
        mutationFn: (userInfo: UserInfoDto) => agent.User.updateUserInfo(userInfo),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['userInfo'] });
            setIsThereChanges(false);
            Alert.alert('Success', 'Profile updated successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        },
        onError: (err: any) => {
            try {
                const message = JSON.parse(JSON.stringify(err));
                const messageBody = message.response?.body;
                if (messageBody?.appStatusCode === ERROR_CODES.UnauthorizedException) {
                    userInfoMutation.reset();
                    navigation.navigate('Login');
                    return;
                }
                Alert.alert('Error', messageBody?.message || message?.message || 'Failed to update profile.');
            } catch {
                Alert.alert('Error', 'Unable to reach server. Please try again.');
            }
        },
    });

    const submit = () => {
        if (!settingsQuery.isSuccess) {
            Alert.alert('Error', 'Load your profile before saving changes.');
            return;
        }
        const trimmedName = fullName.trim();
        const trimmedEmail = email.trim();

        if (!trimmedName || !trimmedEmail) {
            Alert.alert('Error', 'Full name and email are required.');
            return;
        }
        if (!trimmedEmail.includes('@')) {
            Alert.alert('Error', 'Please enter a valid email address.');
            return;
        }

        const userInfo: UserInfoDto = {
            fullName: trimmedName,
            email: trimmedEmail,
            IsPermanentResident: isPermanentResident,
            PrGrantedOn: settingsQuery.data?.PrGrantedOn,
            ApplicationTargetDate: settingsQuery.data?.ApplicationTargetDate,
        };
        userInfoMutation.mutate(userInfo);
    };

    if (settingsQuery.isLoading || userInfoMutation.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }

    if (settingsQuery.isError) {
        return (
            <ScreenContainer contentContainerStyle={styles.screenContent}>
                <Text style={styles.subtitle}>
                    Unable to load your profile. Please try again.
                </Text>
                <Button
                    title="Retry"
                    onPress={() => settingsQuery.refetch()}
                    buttonStyle={styles.primaryButton}
                    containerStyle={styles.primaryButtonContainer}
                />
            </ScreenContainer>
        );
    }

    return (
        <ScreenContainer contentContainerStyle={styles.screenContent}>
            <View style={styles.header}>
                <View style={styles.headerChip}>
                    <Text style={styles.headerChipText}>Account Details</Text>
                </View>
                <Text style={styles.title}>Edit Profile</Text>
                <Text style={styles.subtitle}>
                    Update your personal information and residency status.
                </Text>
            </View>

            <Card style={styles.card}>
                <Input
                    placeholder="Full name"
                    label="Full name"
                    value={fullName}
                    onChangeText={(text) => {
                        if (text !== (settingsQuery.data?.fullName ?? '') && !isThereChanges) {
                            setIsThereChanges(true);
                        }
                        setFullName(text);
                    }}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />
                <Input
                    placeholder="Email"
                    label="Email"
                    value={email}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    onChangeText={(text) => {
                        if (text !== (settingsQuery.data?.email ?? '') && !isThereChanges) {
                            setIsThereChanges(true);
                        }
                        setEmail(text);
                    }}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <View style={styles.toggleRow}>
                    <View style={styles.toggleTextWrap}>
                        <Text style={styles.toggleTitle}>Permanent resident</Text>
                        <Text style={styles.toggleHint}>
                            Toggle on if you hold permanent resident status.
                        </Text>
                    </View>
                    <Switch
                        value={isPermanentResident}
                        onValueChange={(value) => {
                            if (value !== Boolean(settingsQuery.data?.IsPermanentResident) && !isThereChanges) {
                                setIsThereChanges(true);
                            }
                            setIsPermanentResident(value);
                        }}
                    />
                </View>
            </Card>

            <Button
                title="Save changes"
                buttonStyle={styles.primaryButton}
                containerStyle={styles.primaryButtonContainer}
                titleStyle={styles.primaryButtonTitle}
                disabled={!isThereChanges || userInfoMutation.isLoading}
                onPress={submit}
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

export default EditProfileScreen;
