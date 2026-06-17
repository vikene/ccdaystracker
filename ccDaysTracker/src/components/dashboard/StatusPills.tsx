import React from 'react';
import { StyleSheet, View } from 'react-native';
import { differenceInDays, parse } from 'date-fns';
import { Pill } from '@/components/ui/Pill';

export interface StatusPillsProps {
    /** Days in Canada during current 5-yr window. */
    inCanadaDays?: number;
    /** ISO date string (YYYY-MM-DD) when user left Canada, or null/undefined if in Canada. */
    currentlyOutsideSince?: string | null;
}

/**
 * Status pills row: displays current location status ("In Canada" or "Outside") with day count,
 * plus static "5-yr window" pill. Mirrors the `.status-row` primitive from the redesign mockup.
 *
 * States:
 * 1. `currentlyOutsideSince` is set → "Outside · N days" (amber dot)
 * 2. Otherwise → "In Canada · N days" (green dot)
 */
export function StatusPills({
    inCanadaDays = 0,
    currentlyOutsideSince,
}: StatusPillsProps): React.JSX.Element {
    const isOutside = !!currentlyOutsideSince;

    // Calculate days outside if `currentlyOutsideSince` is set
    let daysOutside = 0;
    if (isOutside) {
        try {
            const outsideDate = parse(
                currentlyOutsideSince,
                'yyyy-MM-dd',
                new Date()
            );
            daysOutside = differenceInDays(new Date(), outsideDate);
        } catch {
            daysOutside = 0; // Fallback if parsing fails
        }
    }

    const firstPillLabel = isOutside
        ? `Outside · ${daysOutside} day${daysOutside !== 1 ? 's' : ''}`
        : `In Canada · ${inCanadaDays} day${inCanadaDays !== 1 ? 's' : ''}`;

    const firstPillVariant = isOutside ? 'warn' : 'success';

    return (
        <View style={styles.row}>
            <Pill label={firstPillLabel} variant={firstPillVariant} />
            <Pill label="5-yr window" variant="warn" />
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: 50,
        marginTop: 10,
    },
});
