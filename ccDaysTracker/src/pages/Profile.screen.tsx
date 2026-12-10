import { Dialog } from '@rneui/themed';
import React from 'react';
import {
    Alert,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { useQuery, useQueryClient } from 'react-query';
import agent from "../../agent";
import { ERROR_CODES } from '../ErrorCodes/errorCodes';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProfileCard, CitizenshipGroup, PreferencesGroup, AccountGroup, DataGroup } from '../components/profile';
import { colors, spacing, typography } from '../theme/tokens';

type Props = {
    navigation: any;
    setHasTokenExpired: any;
};
const ProfileScreen = ({ navigation, setHasTokenExpired }: Props) => {
    let queryClient = useQueryClient();
    const settingsQuery = useQuery('userInfo', () => agent.User.getCurrentUserInfo());

    if (settingsQuery.isLoading) {
        return (
            <Dialog isVisible={true} onBackdropPress={() => { }}>
                <Dialog.Loading />
            </Dialog>
        );
    }
    if (settingsQuery.isError) {
        try {
            let message = JSON.parse(JSON.stringify(settingsQuery.error));
            let messageBody = message.response.body;
            if (messageBody.appStatusCode === ERROR_CODES.UnauthorizedException) {
                navigation.navigate('Login');
            }
            if (messageBody.appStatusCode === ERROR_CODES.TokenExpiredException) {
                setHasTokenExpired();
            }
            if (messageBody.appStatusCode === ERROR_CODES.JsonWebTokenException
                || messageBody.appStatusCode === ERROR_CODES.NotBeforeException) {
                Alert.alert("Error, token invalid. Please log in again.");
                navigation.navigate('Login');
            }
            return <Text>
                Error: {message.message}
            </Text>
        }
        catch {
            Alert.alert('Error, unable to reach server. Will retry in 5 seconds.');
            setTimeout(() => {
                queryClient.invalidateQueries({
                    queryKey: ['userInfo']
                });
            }, 5000);
        }
    }
    if (settingsQuery.isSuccess) {
        return (
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
                <ScrollView
                    style={{ flex: 1 }}
                    contentInsetAdjustmentBehavior="never"
                    contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xl }}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={{
                        paddingHorizontal: 16,
                        marginTop: 16,
                    }}>
                        <Text style={{
                            fontSize: typography.sizes['3xl'],
                            fontWeight: typography.weights.extrabold,
                            color: colors.ink,
                        }}>
                            Profile
                        </Text>
                        <Text style={{
                            fontSize: typography.sizes.sm,
                            color: colors.ink2,
                            marginTop: 4,
                            marginBottom: 20,
                        }}>
                            Manage your account, data and notifications
                        </Text>
                        <ProfileCard style={{ marginBottom: 24 }} navigation={navigation} />
                        <CitizenshipGroup />
                        <PreferencesGroup />
                        <DataGroup />
                    </View>
                    <View style={{ paddingHorizontal: 16 }}>
                        <AccountGroup navigation={navigation} />
                    </View>
                </ScrollView>
            </SafeAreaView>
        );
    }

}

export default ProfileScreen;