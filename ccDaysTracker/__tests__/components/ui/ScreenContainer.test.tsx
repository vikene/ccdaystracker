/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { RefreshControl, Text } from 'react-native';
import { ScreenContainer } from '@/components/ui';
import { SafeAreaView } from 'react-native-safe-area-context';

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

test('ScreenContainer lets tab screens omit the bottom safe-area edge', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <ScreenContainer edges={['top', 'left', 'right']}>
                <Text>Tab content</Text>
            </ScreenContainer>,
        );
    });

    expect(tree!.root.findByType(SafeAreaView).props.edges)
        .toEqual(['top', 'left', 'right']);

    await ReactTestRenderer.act(() => {
        tree!.unmount();
    });
});
