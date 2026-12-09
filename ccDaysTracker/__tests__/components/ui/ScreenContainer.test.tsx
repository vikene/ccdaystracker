/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { RefreshControl, Text } from 'react-native';
import { ScreenContainer } from '@/components/ui';

test('ScreenContainer renders scrollable children', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <ScreenContainer>
                <Text>Content</Text>
            </ScreenContainer>,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('ScreenContainer connects pull-to-refresh to the scrollable body', async () => {
    const onRefresh = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <ScreenContainer
                refreshControl={
                    <RefreshControl refreshing={false} onRefresh={onRefresh} />
                }>
                <Text>Content</Text>
            </ScreenContainer>,
        );
    });

    await ReactTestRenderer.act(() => {
        tree!.root.findByType(RefreshControl).props.onRefresh();
    });

    expect(onRefresh).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(() => {
        tree!.unmount();
    });
});
