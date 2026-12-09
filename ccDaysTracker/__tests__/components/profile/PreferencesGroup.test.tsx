/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { BottomSheet } from '@rneui/themed';
import { PreferencesGroup } from '@/components/profile';
import * as mmkvUtil from '@/Storage/mmkvStorageUtil';

type StorageSetter = ReturnType<typeof mmkvUtil.useStorage>[1];

const renderGroup = async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<PreferencesGroup />);
    });
    return tree!;
};

describe('PreferencesGroup', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('PreferencesGroup snapshot — default closed state with Light appearance', async () => {
        const tree = await renderGroup();
        expect(tree.toJSON()).toMatchSnapshot();
    });

    test('PreferencesGroup snapshot — bottom sheet opened with Light, System, Dark options', async () => {
        const tree = await renderGroup();
        const appearanceRow = tree.root.findByProps({ label: 'Appearance' });

        await ReactTestRenderer.act(() => {
            appearanceRow.props.onPress();
        });

        expect(tree.toJSON()).toMatchSnapshot();
    });

    test('tapping Appearance row opens bottom sheet', async () => {
        const tree = await renderGroup();
        const appearanceRow = tree.root.findByProps({ label: 'Appearance' });

        expect(appearanceRow.props.value).toBe('Light');

        await ReactTestRenderer.act(() => {
            appearanceRow.props.onPress();
        });

        const bottomSheet = tree.root.findByType(BottomSheet);
        expect(bottomSheet.props.isVisible).toBe(true);
    });

    test('tapping Light selects it, updates MMKV, and closes the bottom sheet', async () => {
        let storedValue = 'System';
        const mockSetter = jest.fn<ReturnType<StorageSetter>, Parameters<StorageSetter>>(
            value => {
                storedValue = typeof value === 'function' ? value(storedValue) : value;
            },
        );

        jest.spyOn(mmkvUtil, 'useStorage').mockImplementation((_key, _def) => [
            storedValue,
            mockSetter,
        ]);

        const tree = await renderGroup();
        const appearanceRow = tree.root.findByProps({ label: 'Appearance' });

        // Open sheet
        await ReactTestRenderer.act(() => {
            appearanceRow.props.onPress();
        });

        // Find Light option
        const lightOption = tree.root.findByProps({
            testID: 'appearance-option-light',
        });

        await ReactTestRenderer.act(() => {
            lightOption.props.onPress();
        });

        expect(mockSetter).toHaveBeenCalledWith('Light');
        const bottomSheet = tree.root.findByType(BottomSheet);
        expect(bottomSheet.props.isVisible).toBe(false);
    });

    test('tapping disabled options (System / Dark) is a no-op', async () => {
        const mockSetter = jest.fn();
        jest.spyOn(mmkvUtil, 'useStorage').mockReturnValue(['System', mockSetter]);

        const tree = await renderGroup();
        const appearanceRow = tree.root.findByProps({ label: 'Appearance' });

        // Open sheet
        await ReactTestRenderer.act(() => {
            appearanceRow.props.onPress();
        });

        const systemOption = tree.root.findByProps({
            testID: 'appearance-option-system',
        });
        const darkOption = tree.root.findByProps({
            testID: 'appearance-option-dark',
        });

        await ReactTestRenderer.act(() => {
            systemOption.props.onPress();
        });
        expect(mockSetter).not.toHaveBeenCalled();

        await ReactTestRenderer.act(() => {
            darkOption.props.onPress();
        });
        expect(mockSetter).not.toHaveBeenCalled();

        // Bottom sheet remains open
        const bottomSheet = tree.root.findByType(BottomSheet);
        expect(bottomSheet.props.isVisible).toBe(true);
    });

    test('loads pre-existing appearance choice from MMKV', async () => {
        jest.spyOn(mmkvUtil, 'useStorage').mockReturnValue(['Light', jest.fn()]);

        const tree = await renderGroup();
        const appearanceRow = tree.root.findByProps({ label: 'Appearance' });

        expect(appearanceRow.props.value).toBe('Light');
    });
});
