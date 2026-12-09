/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
    BreakdownStatCards,
    formatPrePrValue,
    prePrProgressPct,
    prProgressPct,
} from '@/components/dashboard';

describe('BreakdownStatCards helpers', () => {
    test('prProgressPct handles 0%, 50%, 100%', () => {
        expect(prProgressPct(0, 1095)).toBe(0);
        expect(prProgressPct(547.5, 1095)).toBe(50);
        expect(prProgressPct(1095, 1095)).toBe(100);
    });

    test('prePrProgressPct handles 0%, 50%, 100%', () => {
        expect(prePrProgressPct(0)).toBe(0);
        expect(prePrProgressPct(182.5)).toBe(50);
        expect(prePrProgressPct(365)).toBe(100);
    });

    test('formatPrePrValue keeps one decimal max and appends cap', () => {
        expect(formatPrePrValue(199.5)).toBe('199.5 / 365');
        expect(formatPrePrValue(200)).toBe('200 / 365');
    });
});

describe('BreakdownStatCards snapshots', () => {
    test('renders 0% bars snapshot', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <BreakdownStatCards
                    prDays={0}
                    required={1095}
                    prePrDaysCredited={0}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders 50% bars snapshot', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <BreakdownStatCards
                    prDays={547.5}
                    required={1095}
                    prePrDaysCredited={182.5}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders 100% bars snapshot', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <BreakdownStatCards
                    prDays={1095}
                    required={1095}
                    prePrDaysCredited={365}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });
});
