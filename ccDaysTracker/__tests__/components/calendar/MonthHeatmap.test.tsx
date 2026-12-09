/**
 * @format
 */

import React from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import {
    MonthHeatmap,
    type MonthDayStatus,
    type MonthHeatmapProps,
} from '@/components/calendar';

const gridLayoutEvent = {
    nativeEvent: {
        layout: { x: 0, y: 0, width: 298, height: 0 },
    },
} as LayoutChangeEvent;

function createDays(length: number): MonthDayStatus[] {
    const statuses: MonthDayStatus[] = ['in', 'travel', 'out'];
    return Array.from({ length }, (_, index) => statuses[index % statuses.length]);
}

async function renderHeatmap(
    props: MonthHeatmapProps,
): Promise<ReactTestRenderer.ReactTestRenderer> {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<MonthHeatmap {...props} />);
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ testID: 'month-heatmap-grid' }).props.onLayout(
            gridLayoutEvent,
        );
    });
    return tree!;
}

test.each([
    ['January', 31, 4],
    ['February 2024', 29, 4],
    ['September', 30, 0],
] as const)(
    '%s renders every day and the expected leading padding',
    async (monthName, dayCount, startWeekday) => {
        const tree = await renderHeatmap({
            monthName,
            days: createDays(dayCount),
            startWeekday,
        });
        const dayCells = tree.root.findAll(
            node => node.type === View && node.props.testID === 'month-heatmap-day',
        );
        const padCells = tree.root.findAll(
            node => node.type === View && node.props.testID === 'month-heatmap-pad',
        );

        expect(dayCells).toHaveLength(dayCount);
        expect(padCells).toHaveLength(startWeekday);
        padCells.forEach(cell => {
            expect(StyleSheet.flatten(cell.props.style).backgroundColor).toBe(
                'transparent',
            );
        });
        expect(tree.toJSON()).toMatchSnapshot();
    },
);