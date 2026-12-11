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
import { spacing } from '@/theme/tokens';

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

test('floors fractional Android grid widths so seven weekday cells plus gaps never overflow', async () => {
    const fractionalWidth = 143.3636474609375;
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <MonthHeatmap monthName="JANUARY" days={createDays(31)} startWeekday={4} />,
        );
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ testID: 'month-heatmap-grid' }).props.onLayout({
            nativeEvent: { layout: { x: 0, y: 0, width: fractionalWidth, height: 0 } },
        } as LayoutChangeEvent);
    });

    const firstCell = tree!.root.findAll(
        node => node.type === View && node.props.testID === 'month-heatmap-day',
    )[0];
    const cellWidth = StyleSheet.flatten(firstCell.props.style).width as number;
    expect(Number.isInteger(cellWidth)).toBe(true);
    expect(cellWidth * 7 + spacing.heatmapGap * 6).toBeLessThanOrEqual(
        Math.floor(fractionalWidth),
    );
});