/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { StatTilesGrid } from '@/components/insights';
import type { InsightsStatsDto } from '@/DTOs/incoming/insightsStats.dto';

describe('StatTilesGrid', () => {
    test('renders 2x2 grid with populated stats', async () => {
        const stats: InsightsStatsDto = {
            longestStreakDays: 214,
            totalTrips: 14,
            avgTripDays: 21,
            longestTripDays: 42,
        };

        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<StatTilesGrid stats={stats} />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders 2x2 grid with null stats gracefully', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<StatTilesGrid stats={null} />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });
});
