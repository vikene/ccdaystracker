import React from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';
import { useMutation } from 'react-query';
import Ionicons from 'react-native-vector-icons/Ionicons';
import agent from '../../../agent';
import { colors, spacing, typography } from '@/theme/tokens';
import { SettingsGroup, SettingsRow } from '@/components/ui';

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

export function DataGroup(): React.JSX.Element {

    const emailBackupMutation = useMutation({
        mutationFn: () => agent.TravelLog.emailCSVBackup(),
        onSuccess: () => {
            Alert.alert('Email sent to your registered email address!');
        },
        onError: () => {
            Alert.alert('Failed to send backup email to registered mail account. Please do not delete your account, yet!');
        },
    });

    const handleExportCSV = async () => {
        try {
            const response: unknown = await agent.TravelLog.getTravelLogs();
            const events = Array.isArray(response)
                ? response
                : isRecord(response) ? response.Events : undefined;
            if (!Array.isArray(events)) {
                throw new Error('The server returned an unexpected travel history format.');
            }

            let csvString = 'TripUniqueId,Arrival,Departure,Days,Destination,Reason,IsPermanentResident\n';
            events.forEach((log: unknown) => {
                if (!isRecord(log) || typeof log.TripUniqueId !== 'string') {
                    throw new Error('The travel history contains an invalid entry.');
                }
                const row = [
                    log.TripUniqueId ?? '',
                    log.ArrivalInCanadaDate ?? '',
                    log.DepartedCanadaOnDate ?? '',
                    log.Days ?? '',
                    log.Destination ?? '',
                    log.ReasonForTravel ?? '',
                    log.IsPermanentResident ?? false,
                ];
                const csvRow = row.map(value => {
                    const strValue = String(value);
                    if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
                        return `"${strValue.replace(/"/g, '""')}"`;
                    }
                    return strValue;
                }).join(',');
                csvString += csvRow + '\n';
            });

            await Share.share({
                message: csvString,
                title: 'Trip History Export',
            });
        } catch (error: any) {
            Alert.alert('Error', `Failed to export CSV: ${error?.message || error}`);
        }
    };

    return (
        <View>
            <Text style={styles.sectionTitle}>Data</Text>
            <SettingsGroup>
                <SettingsRow
                    icon={<Ionicons name="document-text-outline" size={18} color={colors.ink2} />}
                    label="Export CSV"
                    showChevron={true}
                    onPress={handleExportCSV}
                />
                <SettingsRow
                    icon={<Ionicons name="mail-outline" size={18} color={colors.ink2} />}
                    label="Email me a backup"
                    showChevron={true}
                    onPress={() => emailBackupMutation.mutate()}
                />
            </SettingsGroup>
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

export default DataGroup;
