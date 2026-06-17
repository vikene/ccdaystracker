/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Pill, PillVariant } from '@/components/ui';

const variants: (PillVariant | undefined)[] = [
    'success',
    'warn',
    'neutral',
    undefined,
];

test.each(variants)('Pill renders variant=%s', async variant => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <Pill label="In Canada" variant={variant} />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
