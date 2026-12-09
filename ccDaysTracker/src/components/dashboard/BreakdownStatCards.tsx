import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { StatCard } from '@/components/ui';
import { colors } from '@/theme/tokens';

const PRE_PR_CAP = 365;

const clampPercent = (value: number): number =>
    Math.max(0, Math.min(100, value));

export const prProgressPct = (prDays: number, required: number): number => {
    if (required <= 0) {
        return 0;
    }
    return clampPercent((prDays / required) * 100);
};

export const prePrProgressPct = (prePrDaysCredited: number): number =>
    clampPercent((prePrDaysCredited / PRE_PR_CAP) * 100);

export const formatPrePrValue = (prePrDaysCredited: number): string =>
    `${prePrDaysCredited.toLocaleString('en-US', {
        maximumFractionDigits: 1,
    })} / ${PRE_PR_CAP}`;

export interface BreakdownStatCardsProps {
    prDays: number;
    required: number;
    prePrDaysCredited: number;
}

/**
 * Two-card breakdown row under the hero card: PR and Pre-PR credited-day
 * progress with mini bars.
 */
export function BreakdownStatCards({
    prDays,
    required,
    prePrDaysCredited,
}: BreakdownStatCardsProps): React.JSX.Element {
    return (
        <View style={styles.grid}>
            <StatCard
                style={styles.card}
                label="PR days"
                icon={
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                        <Path
                            d="M9 12l2 2 4-4"
                            stroke={colors.accent}
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                        <Circle cx={12} cy={12} r={9} stroke={colors.accent} strokeWidth={2} />
                    </Svg>
                }
                value={prDays}
                sublabel="Credited 1:1"
                variant="pr"
                progress={prProgressPct(prDays, required)}
            />
            <StatCard
                style={styles.card}
                label="Pre-PR days"
                icon={
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                        <Circle cx={12} cy={12} r={9} stroke={colors.warn} strokeWidth={2} />
                        <Path
                            d="M12 7v5l3 2"
                            stroke={colors.warn}
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </Svg>
                }
                value={formatPrePrValue(prePrDaysCredited)}
                sublabel="1/2 credit · cap 365"
                variant="tr"
                progress={prePrProgressPct(prePrDaysCredited)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    card: {
        flex: 1,
    },
});

export default BreakdownStatCards;