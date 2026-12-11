/**
 * @format
 */

import React from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { StyleSheet } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import type { CalendarDto, CalendarDayStatus } from '@/DTOs/incoming/calendar.dto';
import { MonthHeatmap } from '@/components/calendar/MonthHeatmap';
import { MonthsGrid } from '@/components/calendar/MonthsGrid';
import { Card } from '@/components/ui';
import { spacing } from '@/theme/tokens';

function createCalendar(year: number, status: CalendarDayStatus = 'in'): CalendarDto {
    const dayCount = new Date(year, 1, 29).getMonth() === 1 ? 366 : 365;

    return {
        year,
        days: Array.from({ length: dayCount }, () => status),
        inCanadaCount: status === 'out' ? 0 : dayCount,
        totalRecordedDays: dayCount,
    };
}

async function renderGrid(
    props: React.ComponentProps<typeof MonthsGrid>,
): Promise<ReactTestRenderer.ReactTestRenderer> {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<MonthsGrid {...props} />);
    });
    return tree!;
}

test('renders all months in order with correct non-leap-year slices', async () => {
    const tree = await renderGrid({
        calendar: createCalendar(2026),
        onRecordArrival: jest.fn(),
    });
    const months = tree.root.findAllByType(MonthHeatmap);

    expect(months.map(month => month.props.monthName)).toEqual([
        'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
        'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
    ]);
    expect(months.map(month => month.props.days.length)).toEqual([
        31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
    ]);
    expect(months.map(month => month.props.startWeekday)).toEqual([
        4, 0, 0, 3, 5, 1, 3, 6, 2, 4, 0, 2,
    ]);
    expect(tree.toJSON()).toMatchSnapshot();
});

test('uses 29 days for February in a leap year', async () => {
    const tree = await renderGrid({
        calendar: createCalendar(2024),
        onRecordArrival: jest.fn(),
    });

    expect(tree.root.findAllByType(MonthHeatmap)[1].props.days).toHaveLength(29);
});

test('renders 12 measured skeleton cards while loading', async () => {
    const tree = await renderGrid({
        isLoading: true,
        onRecordArrival: jest.fn(),
    });
    const layoutEvent = {
        nativeEvent: {
            layout: { x: 0, y: 0, width: 768, height: 0 },
        },
    } as LayoutChangeEvent;

    await ReactTestRenderer.act(() => {
        tree.root.findByProps({ testID: 'months-grid' }).props.onLayout(layoutEvent);
    });

    const skeletons = tree.root.findAll(
        node => node.type === Card && node.props.testID === 'month-skeleton',
    );
    expect(skeletons).toHaveLength(12);
    skeletons.forEach(skeleton => {
        expect(StyleSheet.flatten(skeleton.props.style).width).toBe(377);
    });
    expect(tree.toJSON()).toMatchSnapshot();
});

test('renders the empty state and invokes its CTA', async () => {
    const onRecordArrival = jest.fn();
    const tree = await renderGrid({
        calendar: createCalendar(2027, 'out'),
        onRecordArrival,
    });

    expect(tree.root.findByProps({ testID: 'months-empty-state' })).toBeDefined();
    await ReactTestRenderer.act(() => {
        tree.root.findByProps({ accessibilityLabel: 'Record arrival' }).props.onPress();
    });

    expect(onRecordArrival).toHaveBeenCalledTimes(1);
    expect(tree.toJSON()).toMatchSnapshot();
});

test('floors fractional Android container widths so two cards plus gap never overflow', async () => {
    const fractionalWidth = 356.727294921875;
    const tree = await renderGrid({
        calendar: createCalendar(2026),
        onRecordArrival: jest.fn(),
    });

    await ReactTestRenderer.act(() => {
        tree.root.findByProps({ testID: 'months-grid' }).props.onLayout({
            nativeEvent: { layout: { x: 0, y: 0, width: fractionalWidth, height: 0 } },
        } as LayoutChangeEvent);
    });

    const cards = tree.root.findAll(
        node => node.type === Card && node.props.testID === 'month-card',
    );
    const cardWidth = StyleSheet.flatten(cards[0].props.style).width as number;
    expect(Number.isInteger(cardWidth)).toBe(true);
    expect(cardWidth * 2 + spacing.lg).toBeLessThanOrEqual(Math.floor(fractionalWidth));
});