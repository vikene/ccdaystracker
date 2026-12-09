import { Button, Dialog, Input } from '@rneui/themed';
import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQueryClient } from 'react-query';
import agent from '../../agent';
import { LoginDto } from '../DTOs/incoming/login.dto';
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { useStorage } from '../Storage/mmkvStorageUtil';
import { Card, ScreenContainer } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';
import { CountryFlagIcon } from '@/components/dashboard/CountryFlagIcon';

type Props = {
    navigation: any;
};
const LoginScreen = ({ navigation }: Props) => {
    const queryClient = useQueryClient();
    const [, setAuthToken] = useStorage('authenticationToken', '');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const loginMutation = useMutation({
        mutationFn: (loginDto: LoginDto) => agent.Authentication.login(loginDto.email, loginDto.password),
        onSuccess: (responseData) => {
            const data = JSON.parse(JSON.stringify(responseData));
            const tokenString: string = data.token;
            agent.setToken(tokenString);
            setAuthToken(tokenString);
            queryClient.resetQueries();
            navigation.navigate('Home');
        },
        onError: (error) => {
            try {
                const message = JSON.parse(JSON.stringify(error));
                const messageBody = message.response.body;
                if (messageBody.appStatusCode === ERROR_CODES.InCorrectPasswordException) {
                    Alert.alert('Invalid email or password');
                }
                if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                    Alert.alert("Error, unauthorized. Please log in again.");
                }
                if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                    Alert.alert("Error, token expired. Please log in again.");
                }
                if (messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException
                    || messageBody.appStatusCode === ERROR_CODES.NotBeforeException) {
                    Alert.alert("Error, token invalid. Please log in again.");
                }
                if (messageBody.appStatusCode === ERROR_CODES.UserDoesNotExistsException) {
                    Alert.alert("Error, user does not exist. Please sign up.");
                }
            }
            catch {
                Alert.alert('Error, unable to reach server. Try again later.');
            }
        },
    })

    const submit = () => {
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
        let loginDto: LoginDto = {
            'email': email.toLocaleLowerCase(),
            'password': password,
        }
        loginMutation.mutate(loginDto);
    }
    if (loginMutation.isLoading) {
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
                    <Text style={styles.headerChipText}>Welcome back</Text>
                </View>
                <Text style={styles.title}>Log in</Text>
                <Text style={styles.subtitle}>
                    Continue tracking your Canada presence journey.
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
                    label="Email"
                    placeholder="name@email.com"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onChangeText={(value) => setEmail(value.toLowerCase())}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />
                <Input
                    label="Password"
                    placeholder="Enter password"
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry={true}
                    onChangeText={(value) => setPassword(value)}
                    inputContainerStyle={styles.inputContainer}
                    labelStyle={styles.label}
                    inputStyle={styles.input}
                />

                <Button
                    title="Log In"
                    buttonStyle={styles.primaryButton}
                    containerStyle={styles.primaryButtonContainer}
                    titleStyle={styles.primaryButtonTitle}
                    onPress={submit}
                />
            </Card>

            <View style={styles.footerRow}>
                <Text style={styles.footerText}>Don&apos;t have an account?</Text>
                <Button
                    type="clear"
                    title="Sign up now"
                    titleStyle={styles.footerAction}
                    onPress={() => navigation.navigate('Register')}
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
    primaryButtonContainer: {
        marginTop: spacing.sm,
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

export default LoginScreen;
