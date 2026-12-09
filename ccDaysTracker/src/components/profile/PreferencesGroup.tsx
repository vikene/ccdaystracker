import React from 'react';
import {
    StyleProp,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import { BottomSheet } from '@rneui/themed';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useStorage } from '@/Storage/mmkvStorageUtil';
import { Badge, SettingsGroup, SettingsRow } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export type AppearanceOption = 'Light' | 'System' | 'Dark';

interface OptionConfig {
    id: AppearanceOption;
    label: string;
    icon: string;
    disabled?: boolean;
    badge?: string;
}

const OPTIONS: OptionConfig[] = [
    { id: 'Light', label: 'Light', icon: 'sunny-outline' },
    {
        id: 'System',
        label: 'System',
        icon: 'phone-portrait-outline',
        disabled: true,
        badge: 'Coming soon',
    },
    {
        id: 'Dark',
        label: 'Dark',
        icon: 'moon-outline',
        disabled: true,
        badge: 'Coming soon',
    },
];

export interface PreferencesGroupProps {
    /** Extra style overrides merged after the base container style. */
    style?: StyleProp<ViewStyle>;
}

/**
 * Preferences settings group: `Appearance` row opening a bottom sheet with
 * `Light`, `System`, and `Dark` options. In v1, `System` and `Dark` are disabled
 * with a "Coming soon" badge. Selection persists to MMKV under the `appearance` key.
 */
export function PreferencesGroup({ style }: PreferencesGroupProps): React.JSX.Element {
    const [appearance, setAppearance] = useStorage('appearance', 'Light');
    const [sheetVisible, setSheetVisible] = React.useState(false);

    const activeAppearance = appearance || 'Light';

    const handleSelect = (option: OptionConfig) => {
        if (option.disabled) {
            return;
        }
        setAppearance(option.id);
        setSheetVisible(false);
    };

    return (
        <View style={style}>
            <Text style={styles.sectionTitle}>Preferences</Text>
            <SettingsGroup>
                <SettingsRow
                    icon={<Ionicons name="contrast-outline" size={18} color={colors.ink2} />}
                    label="Appearance"
                    value={activeAppearance}
                    onPress={() => setSheetVisible(true)}
                />
            </SettingsGroup>

            <BottomSheet
                isVisible={sheetVisible}
                onBackdropPress={() => setSheetVisible(false)}
            >
                <View style={styles.sheetCard}>
                    <View style={styles.handleContainer}>
                        <View style={styles.handle} />
                    </View>
                    <Text style={styles.sheetTitle}>Appearance</Text>
                    <View style={styles.optionsGroup}>
                        {OPTIONS.map((opt, index) => {
                            const isSelected = activeAppearance === opt.id;
                            const isLast = index === OPTIONS.length - 1;
                            return (
                                <TouchableOpacity
                                    key={opt.id}
                                    testID={`appearance-option-${opt.id.toLowerCase()}`}
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        selected: isSelected,
                                        disabled: opt.disabled,
                                    }}
                                    activeOpacity={opt.disabled ? 1 : 0.7}
                                    style={[
                                        styles.optionRow,
                                        isLast && styles.optionRowLast,
                                        opt.disabled && styles.optionRowDisabled,
                                    ]}
                                    onPress={() => handleSelect(opt)}
                                >
                                    <View style={styles.iconTile}>
                                        <Ionicons
                                            name={opt.icon}
                                            size={18}
                                            color={opt.disabled ? colors.ink3 : colors.ink2}
                                        />
                                    </View>
                                    <Text
                                        style={[
                                            styles.optionLabel,
                                            opt.disabled && styles.optionLabelDisabled,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {opt.label}
                                    </Text>
                                    {opt.badge ? (
                                        <Badge label={opt.badge} variant="neutral" />
                                    ) : null}
                                    {isSelected ? (
                                        <Ionicons
                                            name="checkmark"
                                            size={18}
                                            color={colors.brand}
                                            style={styles.checkmark}
                                        />
                                    ) : null}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </BottomSheet>
        </View>
    );
}

const ICON_TILE_SIZE = 32;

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
    sheetCard: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: radii.xxl,
        borderTopRightRadius: radii.xxl,
        paddingTop: spacing.md,
        paddingBottom: spacing.xxxl,
        paddingHorizontal: spacing.xl,
    },
    handleContainer: {
        alignItems: 'center',
        paddingVertical: spacing.xs,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: radii.pill,
        backgroundColor: colors.line,
    },
    sheetTitle: {
        fontSize: typography.sizes.lg,
        fontWeight: typography.weights.bold,
        color: colors.ink,
        marginTop: spacing.sm,
        marginBottom: spacing.lg,
    },
    optionsGroup: {
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: radii.xxl,
        overflow: 'hidden',
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.lg,
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.line,
    },
    optionRowLast: {
        borderBottomWidth: 0,
    },
    optionRowDisabled: {
        opacity: 0.6,
    },
    iconTile: {
        width: ICON_TILE_SIZE,
        height: ICON_TILE_SIZE,
        borderRadius: radii.sm,
        backgroundColor: colors.surface2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    optionLabel: {
        flex: 1,
        fontSize: typography.sizes.base,
        fontWeight: typography.weights.semibold,
        color: colors.ink,
    },
    optionLabelDisabled: {
        color: colors.ink3,
    },
    checkmark: {
        marginLeft: spacing.xs,
    },
});

export default PreferencesGroup;
