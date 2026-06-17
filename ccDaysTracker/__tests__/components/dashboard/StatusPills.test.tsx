/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { StatusPills } from '@/components/dashboard/StatusPills';

describe('StatusPills', () => {
    test('renders snapshot in Canada state', () => {
        const tree = ReactTestRenderer.create(
            <StatusPills inCanadaDays={142} currentlyOutsideSince={null} />
        ).toJSON();
        expect(tree).toMatchSnapshot();
    });

    test('renders snapshot outside state', () => {
        const tree = ReactTestRenderer.create(
            <StatusPills
                inCanadaDays={142}
                currentlyOutsideSince="2026-06-10"
            />
        ).toJSON();
        expect(tree).toMatchSnapshot();
    });

    test('renders with undefined outside date (in Canada)', () => {
        const tree = ReactTestRenderer.create(
            <StatusPills inCanadaDays={142} currentlyOutsideSince={undefined} />
        ).toJSON();
        expect(tree).toMatchSnapshot();
    });

    test('handles singular day correctly', () => {
        const tree = ReactTestRenderer.create(
            <StatusPills inCanadaDays={1} currentlyOutsideSince={null} />
        ).toJSON();
        expect(tree).toMatchSnapshot();
    });
});
