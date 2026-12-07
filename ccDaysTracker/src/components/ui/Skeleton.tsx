import React, { useEffect, useRef } from 'react';
import {
    Animated,
    DimensionValue,
    StyleProp,
    StyleSheet,
    ViewStyle,
} from 'react-native';
import { colors, radii } from '@/theme/tokens';

export interface SkeletonProps {
    /** Explicit width. Defaults to '100%'. */
    width?: DimensionValue;
    /** Explicit height. Defaults to 16. */
    height?: DimensionValue;
    /** Border radius for rounded skeleton boxes. Defaults to radii.sm (6). */
    borderRadius?: number;
    /** Extra style overrides merged after base styles. */
    style?: StyleProp<ViewStyle>;
    /** Optional testID for testing. */
    testID?: string;
}

/**
 * Animated shimmer Skeleton component.
 *
 * Smoothly pulses opacity between 0.35 and 0.85 using React Native's Animated
 * API with native driver support.
 */
export function Skeleton({
    width = '100%',
    height = 16,
    borderRadius = radii.sm,
    style,
    testID,
}: SkeletonProps): React.JSX.Element {
    const opacityAnim = useRef(new Animated.Value(0.35)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(opacityAnim, {
                    toValue: 0.85,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 0.35,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ]),
        );
        loop.start();

        return () => {
            loop.stop();
        };
    }, [opacityAnim]);

    return (
        <Animated.View
            testID={testID}
            style={[
                styles.base,
                {
                    width,
                    height,
                    borderRadius,
                    opacity: opacityAnim,
                },
                style,
            ]}
        />
    );
}

const styles = StyleSheet.create({
    base: {
        backgroundColor: colors.line,
    },
});

export default Skeleton;
