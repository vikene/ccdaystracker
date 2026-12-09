import React from 'react';
import {
    ActionSheetIOS,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
} from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors, radii, typography } from '@/theme/tokens';

export interface GlobalFabProps {
    navigation: any;
    /** For tests only; defaults to the current runtime platform. */
    platformOverride?: 'ios' | 'android';
}

export function GlobalFab({
    navigation,
    platformOverride,
}: GlobalFabProps): React.JSX.Element {
    const [isAndroidSheetOpen, setAndroidSheetOpen] = React.useState(false);
    const platform = platformOverride ?? Platform.OS;

    const onRecordArrival = () => {
        setAndroidSheetOpen(false);
        navigation.navigate('RecordArrival');
    };

    const onRecordDeparture = () => {
        setAndroidSheetOpen(false);
        navigation.navigate('RecordDeparture');
    };

    const onPressFab = () => {
        if (platform === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                {
                    options: ['Cancel', 'Record arrival', 'Record departure'],
                    cancelButtonIndex: 0,
                },
                (buttonIndex) => {
                    if (buttonIndex === 1) {
                        onRecordArrival();
                    }
                    if (buttonIndex === 2) {
                        onRecordDeparture();
                    }
                },
            );
            return;
        }

        setAndroidSheetOpen(true);
    };

    return (
        <>
            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add travel record"
                testID="global-fab"
                onPress={onPressFab}
                style={styles.fab}>
                <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
                    <Defs>
                        <LinearGradient id="fabGrad" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0%" stopColor={colors.brand} />
                            <Stop offset="100%" stopColor="#b91c1c" />
                        </LinearGradient>
                    </Defs>
                    <Rect x="0" y="0" width="100%" height="100%" fill="url(#fabGrad)" />
                </Svg>
                <Svg width={24} height={24} viewBox="0 0 24 24" pointerEvents="none">
                    <Path
                        d="M12 5v14M5 12h14"
                        stroke="#ffffff"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                    />
                </Svg>
            </Pressable>

            <Modal
                animationType="fade"
                transparent={true}
                visible={isAndroidSheetOpen}
                onRequestClose={() => setAndroidSheetOpen(false)}>
                <Pressable
                    testID="global-fab-sheet-overlay"
                    style={styles.overlay}
                    onPress={() => setAndroidSheetOpen(false)}>
                    <Pressable style={styles.sheet} onPress={() => { }}>
                        <Pressable
                            testID="global-fab-record-arrival"
                            style={styles.option}
                            onPress={onRecordArrival}>
                            <Text style={styles.optionText}>Record arrival</Text>
                        </Pressable>
                        <Pressable
                            testID="global-fab-record-departure"
                            style={styles.option}
                            onPress={onRecordDeparture}>
                            <Text style={styles.optionText}>Record departure</Text>
                        </Pressable>
                        <Pressable
                            style={[styles.option, styles.cancelOption]}
                            onPress={() => setAndroidSheetOpen(false)}>
                            <Text style={[styles.optionText, styles.cancelText]}>Cancel</Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        right: 18,
        bottom: 30,
        width: 56,
        height: 56,
        borderRadius: radii.xxl,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        shadowColor: colors.brand,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.35,
        shadowRadius: 24,
        elevation: 10,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.28)',
        justifyContent: 'flex-end',
        padding: 16,
    },
    sheet: {
        backgroundColor: colors.surface,
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.line,
        overflow: 'hidden',
    },
    option: {
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    optionText: {
        color: colors.ink,
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.semibold,
    },
    cancelOption: {
        borderTopWidth: 1,
        borderTopColor: colors.line,
    },
    cancelText: {
        color: colors.ink2,
    },
});

export default GlobalFab;