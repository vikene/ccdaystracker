/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { SettingsRow } from '@/components/ui';

const renderRow = async (element: React.ReactElement) => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(element);
    });
    return tree!;
};

test('SettingsRow snapshot — with value and chevron', async () => {
    const tree = await renderRow(
        <SettingsRow
            icon={<Text>icon</Text>}
            label="Application target date"
            value="Mar 1, 2027"
            onPress={() => { }}
        />,
    );
    expect(tree.toJSON()).toMatchSnapshot();
});

test('SettingsRow snapshot — without value, last row', async () => {
    const tree = await renderRow(
        <SettingsRow
            icon={<Text>icon</Text>}
            label="Travel reminders"
            showChevron={false}
            isLast
        />,
    );
    expect(tree.toJSON()).toMatchSnapshot();
});

test('SettingsRow snapshot — danger variant', async () => {
    const tree = await renderRow(
        <SettingsRow
            icon={<Text>icon</Text>}
            label="Delete account"
            variant="danger"
            tileTone="danger"
            showChevron={false}
            onPress={() => { }}
        />,
    );
    expect(tree.toJSON()).toMatchSnapshot();
});

test('SettingsRow snapshot — brand tile tone', async () => {
    const tree = await renderRow(
        <SettingsRow
            icon={<Text>icon</Text>}
            label="Log out"
            tileTone="brand"
            showChevron={false}
            onPress={() => { }}
        />,
    );
    expect(tree.toJSON()).toMatchSnapshot();
});
