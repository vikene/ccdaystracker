/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Card } from '@/components/ui';
import { Text } from 'react-native';

test('Card renders with children', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <Card>
                <Text>Body</Text>
            </Card>,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
