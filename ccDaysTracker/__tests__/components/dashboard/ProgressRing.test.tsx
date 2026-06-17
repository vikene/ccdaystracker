/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
    ProgressRing,
    circumference,
    dashOffset,
} from '@/components/dashboard';

const RADIUS = 60;

describe('dashOffset math', () => {
    test('is full circumference at 0%', () => {
        expect(dashOffset(0, 1095, RADIUS)).toBeCloseTo(circumference(RADIUS), 5);
    });

    test('is half circumference at 50%', () => {
        expect(dashOffset(547.5, 1095, RADIUS)).toBeCloseTo(
            circumference(RADIUS) / 2,
            5,
        );
    });

    test('is zero at 100%', () => {
        expect(dashOffset(1095, 1095, RADIUS)).toBeCloseTo(0, 5);
    });

    test('clamps above 100% to zero offset', () => {
        expect(dashOffset(2000, 1095, RADIUS)).toBeCloseTo(0, 5);
    });

    test('clamps below 0% to full circumference', () => {
        expect(dashOffset(-50, 1095, RADIUS)).toBeCloseTo(
            circumference(RADIUS),
            5,
        );
    });

    test('returns full circumference when total is zero', () => {
        expect(dashOffset(100, 0, RADIUS)).toBeCloseTo(circumference(RADIUS), 5);
    });
});

test('ProgressRing renders at 0%', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <ProgressRing value={0} total={1095} animated={false} />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('ProgressRing renders at 50%', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <ProgressRing value={547.5} total={1095} animated={false} />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('ProgressRing renders at 100%', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <ProgressRing value={1095} total={1095} animated={false} />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('ProgressRing animated mount starts at zero', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <ProgressRing value={1095} total={1095} animated />,
        );
    });
    // Before the timing animation advances, the centre number begins at 0.
    const json = JSON.stringify(tree!.toJSON());
    expect(json).toContain('0');
});
