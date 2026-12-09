/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from 'react-query';
import { CitizenshipGroup, formatDateValue } from '@/components/profile';
import { useUserInfo } from '@/hooks/useUserInfo';

jest.mock('@/hooks/useUserInfo');

const mockUserInfo = (data: Record<string, unknown> | undefined) => {
    (useUserInfo as any).mockReturnValue({
        isLoading: false,
        isSuccess: true,
        data,
    });
};

beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date('2026-06-25T07:00:00.000Z'));
});

afterAll(() => {
    jest.useRealTimers();
});

const renderGroup = async () => {
    const queryClient = new QueryClient();
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <QueryClientProvider client={queryClient}>
                <CitizenshipGroup />
            </QueryClientProvider>,
        );
    });
    return tree!;
};

test('formatDateValue formats an ISO date', () => {
    expect(formatDateValue('2027-03-01')).toBe('Mar 1, 2027');
});

test('formatDateValue returns "Not set" for missing or invalid dates', () => {
    expect(formatDateValue(null)).toBe('Not set');
    expect(formatDateValue(undefined)).toBe('Not set');
    expect(formatDateValue('not-a-date')).toBe('Not set');
});

test('CitizenshipGroup snapshot — both dates set', async () => {
    mockUserInfo({
        fullName: 'Vigneash Sundararajan',
        email: 'v@ex.com',
        IsPermanentResident: true,
        ApplicationTargetDate: '2027-03-01',
        PrGrantedOn: '2024-01-12',
    });
    const tree = await renderGroup();
    expect(tree.toJSON()).toMatchSnapshot();
});

test('CitizenshipGroup snapshot — dates not set', async () => {
    mockUserInfo({
        fullName: 'Vigneash Sundararajan',
        email: 'v@ex.com',
        IsPermanentResident: false,
        ApplicationTargetDate: null,
        PrGrantedOn: null,
    });
    const tree = await renderGroup();
    expect(tree.toJSON()).toMatchSnapshot();
});
