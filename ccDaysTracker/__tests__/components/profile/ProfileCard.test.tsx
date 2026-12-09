/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { ProfileCard, prBadgeLabel } from '@/components/profile';
import { useUserInfo } from '@/hooks/useUserInfo';
import { Badge } from '@/components/ui';

jest.mock('@/hooks/useUserInfo');

const mockUserInfo = (data: Record<string, unknown>) => {
    (useUserInfo as any).mockReturnValue({
        isLoading: false,
        isSuccess: true,
        data,
    });
};

test('prBadgeLabel formats a PR grant date', () => {
    expect(prBadgeLabel('2024-03-15')).toBe(
        'Permanent Resident · since Mar 2024',
    );
});

test('prBadgeLabel returns null for missing or invalid dates', () => {
    expect(prBadgeLabel(null)).toBeNull();
    expect(prBadgeLabel(undefined)).toBeNull();
    expect(prBadgeLabel('not-a-date')).toBeNull();
});

test('ProfileCard snapshot — Permanent Resident', async () => {
    mockUserInfo({
        fullName: 'Vigneash Sundararajan',
        email: 'v@ex.com',
        IsPermanentResident: true,
        PrGrantedOn: '2024-03-15',
    });
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<ProfileCard />);
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('ProfileCard snapshot — Pre-PR', async () => {
    mockUserInfo({
        fullName: 'Vigneash Sundararajan',
        email: 'v@ex.com',
        IsPermanentResident: false,
        PrGrantedOn: null,
    });
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<ProfileCard />);
    });
    expect(tree!.toJSON()).toMatchSnapshot();
});

test.each([
    { isPermanentResident: true, date: null, label: 'Permanent Resident', variant: 'pr' },
    { isPermanentResident: false, date: '2024-03-15', label: 'Pre-PR', variant: 'tr' },
])('uses residency status when the date is $date and PR is $isPermanentResident', async ({
    isPermanentResident, date, label, variant,
}) => {
    mockUserInfo({
        fullName: 'Test User',
        email: 'user@example.com',
        IsPermanentResident: isPermanentResident,
        PrGrantedOn: date,
    });
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<ProfileCard />);
    });

    expect(tree!.root.findByType(Badge).props).toMatchObject({ label, variant });

    await ReactTestRenderer.act(() => {
        tree!.unmount();
    });
});
