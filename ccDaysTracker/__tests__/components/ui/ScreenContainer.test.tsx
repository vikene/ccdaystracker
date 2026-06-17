/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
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
