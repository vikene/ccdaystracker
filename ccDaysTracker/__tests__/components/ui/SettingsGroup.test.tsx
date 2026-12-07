/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { SettingsGroup, SettingsRow } from '@/components/ui';

test('SettingsGroup snapshot — drops the last row hairline', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <SettingsGroup>
                <SettingsRow
                    icon={<Text>a</Text>}
                    label="Application target date"
                    value="Mar 1, 2027"
                />
                <SettingsRow
                    icon={<Text>b</Text>}
                    label="PR granted on"
                    value="Jan 12, 2024"
                />
            </SettingsGroup>,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
