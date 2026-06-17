/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Badge, BadgeVariant } from '@/components/ui';

const variants: BadgeVariant[] = ['pr', 'tr', 'open'];

test.each(variants)('Badge renders variant=%s', async variant => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <Badge label={variant.toUpperCase()} variant={variant} />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
