import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Dialog } from '@rneui/themed';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useMutation } from 'react-query';
import agent from '../../../agent';
import { removeStorageItem } from '@/Storage/mmkvStorageUtil';
import { colors, spacing, typography } from '@/theme/tokens';
import { SettingsGroup, SettingsRow } from '@/components/ui';

export interface AccountGroupProps {
    /** Navigation object used to return the user to the `Login` screen. */
    navigation: { navigate: (screen: string) => void };
}

/**
 * Account settings group: `Log out` and `Delete account` rows.
 *
 * `Log out` clears the stored `authenticationToken`, resets the agent token and
 * navigates to `Login`. `Delete account` opens a confirmation `Dialog`; on
 * confirm it calls `agent.User.deleteUserAccount()` and, on success, performs
 * the same logout flow.
 */
export function AccountGroup({ navigation }: AccountGroupProps): React.JSX.Element {
    const [confirmVisible, setConfirmVisible] = React.useState(false);

    const logout = React.useCallback(() => {
        removeStorageItem('authenticationToken');
        agent.setToken('');
        navigation.navigate('Login');
    }, [navigation]);

    const deleteAccountMutation = useMutation({
        mutationFn: () => agent.User.deleteUserAccount(),
        onSuccess: () => {
            logout();
        },
        onError: () => {
            Alert.alert('Failed deleting account, we are working to fix this issue.');
        },
    });

    const handleLogout = () => {
        logout();
    };

    const handleConfirmDelete = () => {
        setConfirmVisible(false);
        deleteAccountMutation.mutate();
    };

    return (
        <View>
            <Text style={styles.sectionTitle}>Account</Text>
            <SettingsGroup>
                <SettingsRow
                    icon={<Ionicons name="log-out-outline" size={18} color={colors.ink2} />}
                    label="Log out"
                    tileTone="brand"
                    showChevron={false}
                    onPress={handleLogout}
                />
                <SettingsRow
                    icon={<Ionicons name="trash-outline" size={18} color={colors.brand} />}
                    label="Delete account"
                    variant="danger"
                    tileTone="danger"
                    showChevron={false}
                    onPress={() => setConfirmVisible(true)}
                />
            </SettingsGroup>

            <Dialog
                isVisible={confirmVisible}
                onBackdropPress={() => setConfirmVisible(false)}>
                <Dialog.Title title="Delete user account" />
                <Text>Confirm delete account and all data associated with it ?</Text>
                <Dialog.Actions>
                    <Dialog.Button title="Delete" onPress={handleConfirmDelete} />
                    <Dialog.Button
                        title="Cancel"
                        onPress={() => setConfirmVisible(false)}
                    />
                </Dialog.Actions>
            </Dialog>
        </View>
    );
}

const styles = StyleSheet.create({
    sectionTitle: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.bold,
        color: colors.ink3,
        textTransform: 'uppercase',
        letterSpacing: 0.9,
        marginTop: spacing.xxxl,
        marginBottom: spacing.sm,
        marginHorizontal: spacing.xs,
    },
});

export default AccountGroup;
