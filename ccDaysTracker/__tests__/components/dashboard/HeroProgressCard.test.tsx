/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { HeroProgressCard } from '@/components/dashboard';

test('HeroProgressCard renders mid-progress state', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <HeroProgressCard
                totalCredited={829.5}
                required={1095}
                daysRemaining={265.5}
                progressPct={76}
                animated={false}
            />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('HeroProgressCard renders complete state', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <HeroProgressCard
                totalCredited={1095}
                required={1095}
                daysRemaining={0}
                progressPct={100}
                animated={false}
            />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});
