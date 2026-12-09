/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { ActionSheetIOS, Modal } from 'react-native';
import { GlobalFab } from '@/components/dashboard';

let tree: ReactTestRenderer.ReactTestRenderer | undefined;

async function renderFab(platform: 'ios' | 'android', navigate = jest.fn()) {
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <GlobalFab navigation={{ navigate }} platformOverride={platform} />,
        );
    });
    return tree!;
}

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
    jest.restoreAllMocks();
});

describe('GlobalFab', () => {
    test('renders snapshot', async () => {
        const rendered = await renderFab('android');
        expect(rendered.root.findByProps({ testID: 'global-fab' }).props.accessibilityLabel)
            .toBe('Add travel record');
        expect(rendered.toJSON()).toMatchSnapshot();
    });

    test.each([
        { option: 'arrival', route: 'RecordArrival' },
        { option: 'departure', route: 'RecordDeparture' },
    ])('Android $option selection navigates and closes the sheet', async ({ option, route }) => {
        const navigate = jest.fn();
        const rendered = await renderFab('android', navigate);

        await ReactTestRenderer.act(() => {
            rendered.root.findByProps({ testID: 'global-fab' }).props.onPress();
        });
        await ReactTestRenderer.act(() => {
            rendered.root.findByProps({ testID: `global-fab-record-${option}` }).props.onPress();
        });

        expect(navigate).toHaveBeenCalledWith(route);
        expect(rendered.root.findByType(Modal).props.visible).toBe(false);
    });

    test('Android dismissal closes the sheet without navigating', async () => {
        const navigate = jest.fn();
        const rendered = await renderFab('android', navigate);
        await ReactTestRenderer.act(() => {
            rendered.root.findByProps({ testID: 'global-fab' }).props.onPress();
        });
        await ReactTestRenderer.act(() => {
            rendered.root.findByProps({ testID: 'global-fab-sheet-overlay' }).props.onPress();
        });

        expect(navigate).not.toHaveBeenCalled();
        expect(rendered.root.findByType(Modal).props.visible).toBe(false);
    });

    test.each([
        { option: 'arrival', selection: 1, route: 'RecordArrival' },
        { option: 'departure', selection: 2, route: 'RecordDeparture' },
    ])('iOS $option selection navigates to the matching form', async ({ selection, route }) => {
        const navigate = jest.fn();
        jest.spyOn(ActionSheetIOS, 'showActionSheetWithOptions')
            .mockImplementation((_options, onSelect) => onSelect(selection));
        const rendered = await renderFab('ios', navigate);

        await ReactTestRenderer.act(() => {
            rendered.root.findByProps({ testID: 'global-fab' }).props.onPress();
        });

        expect(navigate).toHaveBeenCalledWith(route);
    });

    test('iOS cancellation does not navigate', async () => {
        const navigate = jest.fn();
        jest.spyOn(ActionSheetIOS, 'showActionSheetWithOptions')
            .mockImplementation((_options, onSelect) => onSelect(0));
        const rendered = await renderFab('ios', navigate);

        await ReactTestRenderer.act(() => {
            rendered.root.findByProps({ testID: 'global-fab' }).props.onPress();
        });

        expect(navigate).not.toHaveBeenCalled();
    });
});
