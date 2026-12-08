/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
    YearlyBarsChart,
    calculateBarColumn,
} from '@/components/insights';
import type { InsightsYearlyDto } from '@/DTOs/incoming/insightsYearly.dto';

describe('YearlyBarsChart', () => {
    test('renders scenario 1: all-five-years populated', async () => {
        const data: InsightsYearlyDto[] = [
            { year: 2022, prDays: 0, prePrDays: 186 },
            { year: 2023, prDays: 0, prePrDays: 235 },
            { year: 2024, prDays: 70, prePrDays: 48 },
            { year: 2025, prDays: 348, prePrDays: 0 },
            { year: 2026, prDays: 142, prePrDays: 0 },
        ];

        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<YearlyBarsChart data={data} />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders scenario 2: mixed scenario (empty years, single segment, stacked)', async () => {
        const data: InsightsYearlyDto[] = [
            { year: 2022, prDays: 0, prePrDays: 0 },
            { year: 2023, prDays: 0, prePrDays: 150 },
            { year: 2024, prDays: 120, prePrDays: 80 },
            { year: 2025, prDays: 280, prePrDays: 0 },
            { year: 2026, prDays: 0, prePrDays: 0 },
        ];

        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<YearlyBarsChart data={data} />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders scenario 3: first-year-only scenario', async () => {
        const data: InsightsYearlyDto[] = [
            { year: 2022, prDays: 50, prePrDays: 0 },
            { year: 2023, prDays: 0, prePrDays: 0 },
            { year: 2024, prDays: 0, prePrDays: 0 },
            { year: 2025, prDays: 0, prePrDays: 0 },
            { year: 2026, prDays: 0, prePrDays: 0 },
        ];

        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<YearlyBarsChart data={data} />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders responsive container widths (250px and 330px)', async () => {
        const data: InsightsYearlyDto[] = [
            { year: 2022, prDays: 100, prePrDays: 50 },
            { year: 2023, prDays: 200, prePrDays: 0 },
        ];

        let tree250: ReactTestRenderer.ReactTestRenderer;
        let tree330: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree250 = ReactTestRenderer.create(
                <YearlyBarsChart data={data} style={{ width: 250 }} />,
            );
            tree330 = ReactTestRenderer.create(
                <YearlyBarsChart data={data} style={{ width: 330 }} />,
            );
        });

        expect(tree250!.toJSON()).toBeTruthy();
        expect(tree330!.toJSON()).toBeTruthy();
    });
});

describe('calculateBarColumn', () => {
    test('empty years render as flat baseline (height 2) with 0 totalDays', () => {
        const result = calculateBarColumn(0, 0, 300);
        expect(result.totalDays).toBe(0);
        expect(result.stackHeight).toBe(2);
        expect(result.prHeight).toBe(0);
        expect(result.prePrHeight).toBe(0);
    });

    test('stacks render correctly when only PR segment is non-zero', () => {
        const result = calculateBarColumn(200, 0, 200);
        expect(result.totalDays).toBe(200);
        expect(result.stackHeight).toBe(130);
        expect(result.prHeight).toBe(130);
        expect(result.prePrHeight).toBe(0);
    });

    test('stacks render correctly when only Pre-PR segment is non-zero', () => {
        const result = calculateBarColumn(0, 100, 200);
        expect(result.totalDays).toBe(100);
        expect(result.stackHeight).toBe(65);
        expect(result.prHeight).toBe(0);
        expect(result.prePrHeight).toBe(65);
    });

    test('stacks render correctly when both segments are non-zero', () => {
        const result = calculateBarColumn(150, 50, 200);
        expect(result.totalDays).toBe(200);
        expect(result.stackHeight).toBe(130);
        expect(result.prHeight + result.prePrHeight).toBe(130);
        expect(result.prHeight).toBeGreaterThan(0);
        expect(result.prePrHeight).toBeGreaterThan(0);
    });
});
