import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Dialog } from '@rneui/themed';
import DatePicker from 'react-native-date-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { format, parse, startOfDay } from 'date-fns';
import { useMutation, useQueryClient } from 'react-query';
import agent from '../../../agent';
import { UserInfoDto } from '@/DTOs/incoming/userInfo.dto';
import { USER_INFO_QUERY_KEY, useUserInfo } from '@/hooks/useUserInfo';
import { colors, spacing, typography } from '@/theme/tokens';
import { SettingsGroup, SettingsRow } from '@/components/ui';

/** Editable date fields surfaced by the Citizenship group. */
type DateField = 'ApplicationTargetDate' | 'PrGrantedOn';

const ISO_FORMAT = 'yyyy-MM-dd';
const DISPLAY_FORMAT = 'MMM d, yyyy';

/**
 * Formats an ISO date (`yyyy-MM-dd`) as `MMM d, yyyy`, falling back to
 * `Not set` when the value is missing or unparseable.
 */
export const formatDateValue = (iso?: string | null): string => {
    if (!iso) {
        return 'Not set';
    }
    const parsed = parse(iso, ISO_FORMAT, new Date());
    if (Number.isNaN(parsed.getTime())) {
        return 'Not set';
    }
    return format(parsed, DISPLAY_FORMAT);
};

/** Parses an ISO date into a `Date`, defaulting to today when absent/invalid. */
const toPickerDate = (iso?: string | null): Date => {
    if (iso) {
        const parsed = parse(iso, ISO_FORMAT, new Date());
        if (!Number.isNaN(parsed.getTime())) {
            return parsed;
        }
    }
    return startOfDay(new Date());
};

/**
 * Citizenship settings group: editable `Application target date` and
 * `PR granted on` rows. Tapping a row opens a modal date picker; confirming
 * performs an optimistic `userInfo` update via `agent.User.updateUserInfo()`,
 * rolling back and surfacing an error dialog on failure.
 */
export function CitizenshipGroup(): React.JSX.Element {
    const userQuery = useUserInfo();
    const queryClient = useQueryClient();

    const [activeField, setActiveField] = React.useState<DateField | null>(null);
    const [errorVisible, setErrorVisible] = React.useState(false);

    const mutation = useMutation<UserInfoDto, unknown, UserInfoDto, { previous?: UserInfoDto }>({
        mutationFn: (userInfo: UserInfoDto) => agent.User.updateUserInfo(userInfo),
        onMutate: async (next: UserInfoDto) => {
            await queryClient.cancelQueries({ queryKey: [USER_INFO_QUERY_KEY] });
            const previous = queryClient.getQueryData<UserInfoDto>(USER_INFO_QUERY_KEY);
            queryClient.setQueryData<UserInfoDto>(USER_INFO_QUERY_KEY, next);
            return { previous };
        },
        onError: (_error, _next, context) => {
            if (context?.previous) {
                queryClient.setQueryData(USER_INFO_QUERY_KEY, context.previous);
            }
            setErrorVisible(true);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: [USER_INFO_QUERY_KEY] });
        },
    });

    const today = startOfDay(new Date());

    const handleConfirm = (date: Date) => {
        const field = activeField;
        setActiveField(null);
        if (!field || !userQuery.data) {
            return;
        }
        const picked = startOfDay(date);
        // Guard against out-of-range values in case the platform picker allows them.
        if (field === 'ApplicationTargetDate' && picked.getTime() < today.getTime()) {
            return;
        }
        if (field === 'PrGrantedOn' && picked.getTime() > today.getTime()) {
            return;
        }
        const userInfo: UserInfoDto = {
            ...userQuery.data,
            [field]: format(picked, ISO_FORMAT),
        };
        mutation.mutate(userInfo);
    };

    const data = userQuery.data;

    return (
        <View>
            <Text style={styles.sectionTitle}>Citizenship</Text>
            <SettingsGroup>
                <SettingsRow
                    icon={<Ionicons name="star-outline" size={18} color={colors.ink2} />}
                    label="Application target date"
                    value={formatDateValue(data?.ApplicationTargetDate)}
                    onPress={() => setActiveField('ApplicationTargetDate')}
                />
                <SettingsRow
                    icon={<Ionicons name="calendar-outline" size={18} color={colors.ink2} />}
                    label="PR granted on"
                    value={formatDateValue(data?.PrGrantedOn)}
                    onPress={() => setActiveField('PrGrantedOn')}
                />
            </SettingsGroup>

            <DatePicker
                modal
                mode="date"
                open={activeField !== null}
                date={toPickerDate(
                    activeField === 'ApplicationTargetDate'
                        ? data?.ApplicationTargetDate
                        : data?.PrGrantedOn,
                )}
                minimumDate={activeField === 'ApplicationTargetDate' ? today : undefined}
                maximumDate={activeField === 'PrGrantedOn' ? today : undefined}
                onConfirm={handleConfirm}
                onCancel={() => setActiveField(null)}
            />

            <Dialog
                isVisible={errorVisible}
                onBackdropPress={() => setErrorVisible(false)}>
                <Dialog.Title title="Couldn't save changes" />
                <Text>
                    We couldn't update your dates right now. Please check your
                    connection and try again.
                </Text>
                <Dialog.Actions>
                    <Dialog.Button
                        title="OK"
                        onPress={() => setErrorVisible(false)}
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

export default CitizenshipGroup;
