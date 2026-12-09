/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { SectionHeader } from '@/components/ui';

test('SectionHeader renders title only', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<SectionHeader title="Recent Trips" />);
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('SectionHeader renders with action link', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <SectionHeader title="Recent Trips" actionLabel="See all" onAction={() => { }} />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
