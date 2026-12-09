/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { PaceCard, formatPaceDate } from '@/components/insights';

describe('PaceCard', () => {
    test('does not claim eligibility when no forecast has been supplied', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<PaceCard />);
        });

        expect(tree!.root.findAllByProps({ children: "You're eligible today" }))
            .toHaveLength(0);

        await ReactTestRenderer.act(() => {
            tree!.unmount();
        });
    });

    test('renders pace projection branch with projected and stay-put dates', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <PaceCard
                    avgDaysPerMonth={26}
                    projectedEligibleDate="2027-03-01"
                    ifYouStayPutDate="2026-11-08"
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders already eligible branch with success accent', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <PaceCard
                    avgDaysPerMonth={28}
                    projectedEligibleDate={null}
                    ifYouStayPutDate={null}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders forced isEligible=true branch with success accent', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <PaceCard
                    avgDaysPerMonth={30}
                    projectedEligibleDate="2027-03-01"
                    isEligible={true}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });
});

describe('formatPaceDate', () => {
    test('formats valid YYYY-MM-DD date to MMM d, yyyy', () => {
        expect(formatPaceDate('2027-03-01')).toBe('Mar 1, 2027');
        expect(formatPaceDate('2026-11-08')).toBe('Nov 8, 2026');
    });

    test('returns empty string for null or undefined', () => {
        expect(formatPaceDate(null)).toBe('');
        expect(formatPaceDate(undefined)).toBe('');
    });

    test('returns original string if parsing fails', () => {
        expect(formatPaceDate('not-a-date')).toBe('not-a-date');
    });
});
