import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Easing,
    StyleProp,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors, typography } from '@/theme/tokens';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface ProgressRingProps {
    /** Current value (credited days). */
    value: number;
    /** Target value (required days). */
    total: number;
    /** Square edge length of the ring (px). Defaults to `132`. */
    size?: number;
    /** Stroke width of the ring (px). Defaults to `12`. */
    strokeWidth?: number;
    /** Gradient start colour. Defaults to brand red. */
    gradientFrom?: string;
    /** Gradient end colour. Defaults to deep brand red. */
    gradientTo?: string;
    /**
     * Animate the ring fill and centre number from zero up to `value` whenever
     * `value` / `total` change (first load and data refresh). Defaults to
     * `true`.
     */
    animated?: boolean;
    /** Fill animation duration (ms). Defaults to `900`. */
    animationDuration?: number;
    /** Extra style overrides merged after the base wrapper style. */
    style?: StyleProp<ViewStyle>;
}

const clampFraction = (value: number, total: number): number => {
    if (!Number.isFinite(value) || !Number.isFinite(total) || total <= 0) {
        return 0;
    }
    return Math.max(0, Math.min(1, value / total));
};

/**
 * Circumference of the ring's stroke path for a given radius.
 */
export const circumference = (radius: number): number => 2 * Math.PI * radius;

/**
 * Stroke dash offset that fills the ring proportionally to `value / total`.
 * At 0% the offset equals the full circumference (empty); at 100% it is `0`
 * (full). Exposed for unit testing the fill math.
 */
export const dashOffset = (
    value: number,
    total: number,
    radius: number,
): number => {
    const c = circumference(radius);
    return c * (1 - clampFraction(value, total));
};

const formatNumber = (value: number): string =>
    value.toLocaleString('en-US', { maximumFractionDigits: 1 });

/**
 * Circular progress ring rendered with `react-native-svg`. Shows a gradient
 * arc over a neutral track, with the credited `value` and an `of {total}`
 * label centred inside. Mirrors the `.ring` primitive from the redesign
 * mockup.
 */
export function ProgressRing({
    value,
    total,
    size = 200,
    strokeWidth = 20,
    gradientFrom = colors.brand,
    gradientTo = '#7f1d1d',
    animated = true,
    animationDuration = 900,
    style,
}: ProgressRingProps): React.JSX.Element {
    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const c = circumference(radius);
    const targetOffset = dashOffset(value, total, radius);

    // Drives both the ring fill and the counting number, 0 (empty) -> 1 (target).
    const progress = useRef(new Animated.Value(animated ? 0 : 1)).current;
    const [displayValue, setDisplayValue] = useState(animated ? 0 : value);

    useEffect(() => {
        if (!animated) {
            progress.setValue(1);
            setDisplayValue(value);
            return;
        }

        const listenerId = progress.addListener(({ value: fraction }) => {
            setDisplayValue(value * fraction);
        });

        progress.setValue(0);
        const animation = Animated.timing(progress, {
            toValue: 1,
            duration: animationDuration,
            easing: Easing.out(Easing.cubic),
            // strokeDashoffset is not supported by the native driver.
            useNativeDriver: false,
        });
        animation.start();

        return () => {
            progress.removeListener(listenerId);
            animation.stop();
        };
    }, [value, total, animated, animationDuration, progress]);

    const animatedOffset = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [c, targetOffset],
    });

    return (
        <View style={[styles.wrap, { width: size, height: size }, style]}>
            <Svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                style={styles.svg}>
                <Defs>
                    <LinearGradient id="progressRingGradient" x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0%" stopColor={gradientFrom} />
                        <Stop offset="100%" stopColor={gradientTo} />
                    </LinearGradient>
                </Defs>
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={colors.track}
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                <AnimatedCircle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke="url(#progressRingGradient)"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={animated ? animatedOffset : targetOffset}
                    transform={`rotate(-90 ${center} ${center})`}
                />
            </Svg>
            <View style={styles.numWrap} pointerEvents="none">
                <Text style={styles.big}>{formatNumber(displayValue)}</Text>
                <Text style={styles.small}>of {formatNumber(total)}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    svg: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    numWrap: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    big: {
        fontSize: typography.sizes['6xl'],
        fontWeight: typography.weights.extrabold,
        letterSpacing: -0.6,
        lineHeight: typography.sizes['6xl'],
        color: colors.ink,
    },
    small: {
        fontSize: typography.sizes.xs,
        fontWeight: typography.weights.semibold,
        letterSpacing: 0.44,
        textTransform: 'uppercase',
        color: colors.ink3,
        marginTop: 4,
    },
});

export default ProgressRing;
