import React from 'react';
import {
    LayoutChangeEvent,
    StyleProp,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export interface SummaryCardProps {
    inCanadaCount: number;
    totalRecordedDays: number;
    style?: StyleProp<ViewStyle>;
}

export function SummaryCard({
    inCanadaCount,
    totalRecordedDays,
    style,
}: SummaryCardProps): React.JSX.Element {
    const [cardWidth, setCardWidth] = React.useState(0);
    const handleLayout = (event: LayoutChangeEvent) => {
        setCardWidth(event.nativeEvent.layout.width);
    };

    return (
        <View style={[styles.card, style]} onLayout={handleLayout}>
            {cardWidth > 0 ? (
                <Svg style={StyleSheet.absoluteFill} width={cardWidth} height={CARD_HEIGHT}>
                    <Defs>
                        <LinearGradient id="calendarSummaryGradient" x1="0" y1="0" x2="1" y2="1">
                            <Stop offset="0%" stopColor={colors.ink} />
                            <Stop offset="100%" stopColor={colors.summaryEnd} />
                        </LinearGradient>
                    </Defs>
                    <Rect
                        width={cardWidth}
                        height={CARD_HEIGHT}
                        rx={radii.xl}
                        ry={radii.xl}
                        fill="url(#calendarSummaryGradient)"
                    />
                </Svg>
            ) : null}
            <Text style={styles.label}>In Canada this year</Text>
            <Text style={styles.value}>
                {inCanadaCount} / {totalRecordedDays} days
            </Text>
        </View>
    );
}

const CARD_HEIGHT = 132;

const styles = StyleSheet.create({
    card: {
        width: '100%',
        height: CARD_HEIGHT,
        justifyContent: 'center',
        overflow: 'hidden',
        borderRadius: radii.xl,
        backgroundColor: colors.summaryEnd,
        padding: spacing.xxxl,
    },
    label: {
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.semibold,
        color: colors.ink3,
    },
    value: {
        marginTop: spacing.sm,
        fontSize: typography.sizes['6xl'],
        lineHeight: 38,
        fontWeight: typography.weights.extrabold,
        color: colors.surface,
    },
});

export default SummaryCard;