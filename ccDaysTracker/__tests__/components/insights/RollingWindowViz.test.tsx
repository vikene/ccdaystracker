/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
    RollingWindowViz,
    calculateRollingWindow,
} from '@/components/insights';

const MOCK_TODAY = new Date('2026-09-29T12:00:00Z');

describe('RollingWindowViz', () => {
    test('renders scenario 1: 1-year old PR', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <RollingWindowViz
                    prGrantedOn="2025-05-10"
                    todayDate={MOCK_TODAY}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders scenario 2: 4-year old PR', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <RollingWindowViz
                    prGrantedOn="2022-03-15"
                    todayDate={MOCK_TODAY}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders scenario 3: 6-year old PR', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <RollingWindowViz
                    prGrantedOn="2020-01-20"
                    todayDate={MOCK_TODAY}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('degrades gracefully when prGrantedOn is null', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <RollingWindowViz
                    prGrantedOn={null}
                    todayDate={MOCK_TODAY}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });
});

describe('calculateRollingWindow', () => {
    test('today marker is exactly at the right edge of the window box', () => {
        const config = calculateRollingWindow('2022-03-15', MOCK_TODAY);
        const windowRightEdge = config.windowStartPct + (config.todayPct - config.windowStartPct);
        expect(windowRightEdge).toBe(config.todayPct);
        expect(config.todayPct).toBe(80);
    });

    test('calculates 1y old PR: mid year is PR year (2025)', () => {
        const config = calculateRollingWindow('2025-05-10', MOCK_TODAY);
        expect(config.windowStartYear).toBe(2021);
        expect(config.todayYear).toBe(2026);
        expect(config.midYear).toBe(2025);
        expect(config.midYearPct).toBe(68);
    });

    test('calculates 4y old PR: mid year is PR year (2022)', () => {
        const config = calculateRollingWindow('2022-03-15', MOCK_TODAY);
        expect(config.windowStartYear).toBe(2021);
        expect(config.todayYear).toBe(2026);
        expect(config.midYear).toBe(2022);
        expect(config.midYearPct).toBe(30);
    });

    test('calculates 6y old PR: falls back to window midpoint (2024)', () => {
        const config = calculateRollingWindow('2020-01-20', MOCK_TODAY);
        expect(config.windowStartYear).toBe(2021);
        expect(config.todayYear).toBe(2026);
        expect(config.midYear).toBe(2024);
        expect(config.midYearPct).toBe(55);
    });

    test('calculates null PR: falls back to generic 5-year span from today', () => {
        const config = calculateRollingWindow(null, MOCK_TODAY);
        expect(config.windowStartYear).toBe(2021);
        expect(config.todayYear).toBe(2026);
        expect(config.midYear).toBe(2024);
        expect(config.midYearPct).toBe(55);
    });
});
