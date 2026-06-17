/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { IconTile, IconTileTint } from '@/components/ui';

const tints: IconTileTint[] = ['accent', 'warn', 'indigo'];

test.each(tints)('IconTile renders tint=%s', async tint => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <IconTile tint={tint} size={32}>
                <Text>★</Text>
            </IconTile>,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
