/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { StatCard } from '@/components/ui';

test('StatCard renders pr variant with progress bar', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <StatCard
                label="PR Days"
                value={730}
                sublabel="of 1095 required"
                variant="pr"
                progress={58}
                icon={<Text>★</Text>}
            />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('StatCard renders tr variant without progress bar', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <StatCard label="Trips" value={4} sublabel="this year" variant="tr" />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
