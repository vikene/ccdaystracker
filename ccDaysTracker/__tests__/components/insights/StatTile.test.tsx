/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';
import { StatTile, formatStatTileValue } from '@/components/insights';

describe('StatTile', () => {
    test('renders streak tile variant (brand red)', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <StatTile
                    label="Longest streak in Canada"
                    value={214}
                    unit="d"
                    tint="brand"
                    icon={<Text>🔥</Text>}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders trips tile variant (indigo)', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <StatTile
                    label="Total trips abroad"
                    value={14}
                    tint="indigo"
                    icon={<Text>✈️</Text>}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders average trip length tile variant (accent teal)', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <StatTile
                    label="Average trip length"
                    value={21}
                    unit="d"
                    tint="accent"
                    icon={<Text>⏱️</Text>}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders longest trip tile variant (amber warn)', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <StatTile
                    label="Longest single trip"
                    value={42}
                    unit="d"
                    tint="warn"
                    icon={<Text>📅</Text>}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders empty dash for null value', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <StatTile
                    label="Longest streak in Canada"
                    value={null}
                    unit="d"
                    tint="brand"
                    icon={<Text>🔥</Text>}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });
});

describe('formatStatTileValue', () => {
    test('formats positive numbers with unit', () => {
        expect(formatStatTileValue(214, 'd')).toBe('214d');
        expect(formatStatTileValue(14)).toBe('14');
        expect(formatStatTileValue(21, 'd')).toBe('21d');
    });

    test('renders em-dash for missing values', () => {
        expect(formatStatTileValue(null, 'd')).toBe('—');
        expect(formatStatTileValue(undefined, 'd')).toBe('—');
    });

    test('preserves valid zero counts and day totals', () => {
        expect(formatStatTileValue(0, 'd')).toBe('0d');
        expect(formatStatTileValue(0)).toBe('0');
    });
});
