import { Button, Switch, Input, Dialog } from '@rneui/themed';
import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQueryClient } from 'react-query';
import agent from '../../agent';
import { SignupDto } from '../DTOs/incoming/signup.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useStorage } from '../Storage/mmkvStorageUtil';
import { Card, ScreenContainer } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { CountryFlagIcon } from '@/components/dashboard/CountryFlagIcon';

type Props = {
    navigation: any;
};
const RegisterScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const [, setAuthToken] = useStorage('authenticationToken', '');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [isPermanentResident, setIsPermanentResident] = useState(false);
    const mutation = useMutation({
        mutationFn: (signupDto: SignupDto) => agent.Authentication.register(signupDto),
        onSuccess: (responseData) => {
            const data = JSON.parse(JSON.stringify(responseData));
            agent.setToken(data.token);
            setAuthToken(data.token);
            queryClient.resetQueries();
            navigation.navigate('Home');
        },
        onError: (error) => {
            try {
                const message = JSON.parse(JSON.stringify(error));
                const messageBody = message.response.body;
                if (messageBody.appStatusCode === ERROR_CODES.UserAlreadyExistsException) {
                    Alert.alert('User already exists, Please use login.');
                }
                else {
                    Alert.alert('Failed creating user, Please try again.');
                }
            }
            catch {
                Alert.alert('Failed creating user, Please try again.');
            }
        },
    });
    const submit = () => {
        if (fullName === '') {
            Alert.alert('Please enter your full name');
            return;
        }
        if (email === '') {
            Alert.alert('Please enter your email');
            return;
        }
        if (email.indexOf('@') === -1) {
            Alert.alert('Please enter a valid email');
            return;
        }
        if (password.length < 8) {
            Alert.alert('Password must be at least 8 characters');
            return;
        }
        let signupDto: SignupDto = {
            'email': email.toLocaleLowerCase(),
            'password': password,
            'fullName': fullName,
            'IsPermanentResident': isPermanentResident,
        }
        mutation.mutate(signupDto);
    }

    if (mutation.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        )
    }
    return (
        <ScreenContainer contentContainerStyle={styles.screenContent}>
            <View style={styles.header}>
                <View style={styles.headerChip}>
                    <CountryFlagIcon code="CA" width={18} height={12} />
                    <Text style={styles.headerChipText}>Create account</Text>
                </View>
                <Text style={styles.title}>Register</Text>
                <Text style={styles.subtitle}>
                    Start tracking your travel days with a personalized profile.
                </Text>
            </View>

            <View style={styles.logoWrap}>
                <Image
                    source={require('../../assets/images/ccLogo.jpg')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            <Card style={styles.card}>
                <Input
                    label="Full name"
                    placeholder="Jane Doe"
                    onChangeText={(text) => setFullName(text)}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />
                <Input
                    label="Email"
                    placeholder="name@email.com"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onChangeText={(text) => setEmail(text.toLowerCase())}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />
                <Input
                    label="Password"
                    placeholder="At least 8 characters"
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry={true}
                    onChangeText={(value) => setPassword(value)}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <View style={styles.toggleRow}>
                    <View style={styles.toggleTextWrap}>
                        <Text style={styles.toggleTitle}>Permanent resident</Text>
                        <Text style={styles.toggleHint}>
                            Enable if you are currently a permanent resident.
                        </Text>
                    </View>
                    <Switch
                        value={isPermanentResident}
                        onValueChange={(value) => setIsPermanentResident(value)}
                    />
                </View>

                <Button
                    title="Create Account"
                    buttonStyle={styles.primaryButton}
                    containerStyle={styles.primaryButtonContainer}
                    titleStyle={styles.primaryButtonTitle}
                    onPress={submit}
                />
            </Card>

            <View style={styles.footerRow}>
                <Text style={styles.footerText}>Already have an account?</Text>
                <Button
                    type="clear"
                    title="Log in"
                    titleStyle={styles.footerAction}
                    onPress={() => navigation.navigate('Login')}
                />
            </View>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    screenContent: {
        paddingHorizontal: 16,
        paddingTop: 22,
        paddingBottom: 28,
    },
    header: {
        marginBottom: spacing.lg,
        paddingHorizontal: spacing.xs,
    },
    headerChip: {
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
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
        fontSize: typography.sizes['3xl'],
        color: colors.ink,
        fontWeight: typography.weights.extrabold,
    },
    subtitle: {
        marginTop: spacing.xs,
        fontSize: typography.sizes.base,
        color: colors.ink2,
    },
    logoWrap: {
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    logo: {
        width: 176,
        height: 176,
        borderRadius: radii.xl,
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
        marginTop: spacing.lg,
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
    footerRow: {
        marginTop: spacing.lg,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    footerText: {
        color: colors.ink2,
        fontSize: typography.sizes.base,
    },
    footerAction: {
        color: colors.brand,
        fontWeight: typography.weights.bold,
    },
});

export default RegisterScreen;
