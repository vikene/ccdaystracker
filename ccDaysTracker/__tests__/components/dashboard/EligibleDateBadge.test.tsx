/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
    EligibleDateBadge,
    formatEligibleDate,
} from '@/components/dashboard';

describe('formatEligibleDate', () => {
    test('formats ISO date (YYYY-MM-DD) to "MMM d, yyyy" format', () => {
        const formatted = formatEligibleDate('2027-03-01');
        expect(formatted).toBe('Mar 1, 2027');
    });

    test('handles single-digit day correctly', () => {
        const formatted = formatEligibleDate('2026-01-05');
        expect(formatted).toBe('Jan 5, 2026');
    });

    test('handles double-digit day correctly', () => {
        const formatted = formatEligibleDate('2026-06-28');
        expect(formatted).toBe('Jun 28, 2026');
    });

    test('formats different months correctly', () => {
        expect(formatEligibleDate('2026-12-25')).toBe('Dec 25, 2026');
        expect(formatEligibleDate('2026-07-15')).toBe('Jul 15, 2026');
        expect(formatEligibleDate('2026-11-30')).toBe('Nov 30, 2026');
    });

    test('returns fallback string on parsing error', () => {
        const malformedDate = 'not-a-date';
        const formatted = formatEligibleDate(malformedDate);
        expect(formatted).toBe(malformedDate);
    });
});

describe('EligibleDateBadge', () => {
    test('renders snapshot with eligible date', () => {
        const tree = ReactTestRenderer.create(
            <EligibleDateBadge eligibleDate="2027-03-01" />
        ).toJSON();
        expect(tree).toMatchSnapshot();
    });

    test('renders snapshot with eligible today (null)', () => {
        const tree = ReactTestRenderer.create(
            <EligibleDateBadge eligibleDate={null} />
        ).toJSON();
        expect(tree).toMatchSnapshot();
    });

    test('renders snapshot with undefined eligibleDate (same as null)', () => {
        const tree = ReactTestRenderer.create(
            <EligibleDateBadge />
        ).toJSON();
        expect(tree).toMatchSnapshot();
    });
});
