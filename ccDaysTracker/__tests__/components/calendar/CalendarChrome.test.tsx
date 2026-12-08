/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
    Legend,
    MonthHeatmap,
    SummaryCard,
    YearNavigator,
    minimumCalendarYear,
} from '@/components/calendar';

const summaryLayoutEvent = {
    nativeEvent: {
        layout: { x: 0, y: 0, width: 320, height: 132 },
    },
} as LayoutChangeEvent;

test('SummaryCard renders the calendar totals', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <SummaryCard inCanadaCount={142} totalRecordedDays={159} />,
        );
    });
    await ReactTestRenderer.act(() => {
        tree!.root.find(node => typeof node.props.onLayout === 'function')
            .props.onLayout(summaryLayoutEvent);
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('Legend renders all three statuses', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<Legend />);
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('Legend swatches match the heatmap day colors', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <View>
                <Legend />
                <MonthHeatmap
                    monthName="JANUARY"
                    days={['in', 'travel', 'out']}
                    startWeekday={0}
                />
            </View>,
        );
    });

    const swatches = tree!.root.findByType(Legend).findAll(
        node => node.type === View && StyleSheet.flatten(node.props.style)?.width === 12,
    );
    const cells = tree!.root.findAll(
        node => node.type === View && node.props.testID === 'month-heatmap-day',
    );
    expect(swatches.map(node => StyleSheet.flatten(node.props.style).backgroundColor))
        .toEqual(cells.map(node => StyleSheet.flatten(node.props.style).backgroundColor));

    await ReactTestRenderer.act(() => {
        tree!.unmount();
    });
});

test('YearNavigator renders previous, active and next years', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <YearNavigator
                year={2026}
                minYear={2021}
                maxYear={2027}
                onYearChange={jest.fn()}
            />,
        );
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('YearNavigator disables buttons at clamp bounds', async () => {
    const onYearChange = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <YearNavigator
                year={2021}
                minYear={2021}
                maxYear={2027}
                onYearChange={onYearChange}
            />,
        );
    });

    expect(tree!.root.findByProps({ accessibilityLabel: 'Show 2020' }).props.disabled)
        .toBe(true);
    expect(tree!.root.findByProps({ accessibilityLabel: 'Show 2022' }).props.disabled)
        .toBe(false);

    await ReactTestRenderer.act(() => {
        tree!.update(
            <YearNavigator
                year={2027}
                minYear={2021}
                maxYear={2027}
                onYearChange={onYearChange}
            />,
        );
    });
    expect(tree!.root.findByProps({ accessibilityLabel: 'Show 2028' }).props.disabled)
        .toBe(true);
});

test('YearNavigator reports the selected adjacent year', async () => {
    const onYearChange = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <YearNavigator
                year={2026}
                minYear={2021}
                maxYear={2027}
                onYearChange={onYearChange}
            />,
        );
    });

    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ accessibilityLabel: 'Show 2027' }).props.onPress();
    });
    expect(onYearChange).toHaveBeenCalledWith(2027);
});

test('minimumCalendarYear uses the earlier PR or five-year boundary', () => {
    expect(minimumCalendarYear('2018-03-12', 2026)).toBe(2018);
    expect(minimumCalendarYear('2024-03-12', 2026)).toBe(2021);
    expect(minimumCalendarYear(null, 2026)).toBe(2021);
    expect(minimumCalendarYear('invalid', 2026)).toBe(2021);
});