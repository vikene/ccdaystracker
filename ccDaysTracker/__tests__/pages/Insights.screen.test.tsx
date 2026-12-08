/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import type {
    QueryObserverLoadingErrorResult,
    QueryObserverLoadingResult,
    QueryObserverSuccessResult,
} from 'react-query';
import { PaceCard, StatTilesGrid, YearlyBarsChart } from '@/components/insights';
import InsightsScreen from '@/pages/Insights.screen';
import { useInsightsPace } from '@/hooks/useInsightsPace';
import { useInsightsStats } from '@/hooks/useInsightsStats';
import { useInsightsYearly } from '@/hooks/useInsightsYearly';
import { useUserInfo } from '@/hooks/useUserInfo';

jest.mock('react-query', () => ({
    ...jest.requireActual('react-query'),
    useQueryClient: () => ({
        invalidateQueries: jest.fn(),
    }),
}));

jest.mock('@/hooks/useInsightsPace');
jest.mock('@/hooks/useInsightsStats');
jest.mock('@/hooks/useInsightsYearly');
jest.mock('@/hooks/useUserInfo');

const mockedUseInsightsPace = jest.mocked(useInsightsPace);
const mockedUseInsightsStats = jest.mocked(useInsightsStats);
const mockedUseInsightsYearly = jest.mocked(useInsightsYearly);
const mockedUseUserInfo = jest.mocked(useUserInfo);

function successResult<T>(data: T): QueryObserverSuccessResult<T> {
    return {
        data,
        dataUpdatedAt: 0,
        error: null,
        errorUpdatedAt: 0,
        errorUpdateCount: 0,
        failureCount: 0,
        isError: false,
        isFetched: true,
        isFetchedAfterMount: true,
        isFetching: false,
        isIdle: false,
        isLoading: false,
        isLoadingError: false,
        isPlaceholderData: false,
        isPreviousData: false,
        isRefetchError: false,
        isRefetching: false,
        isStale: false,
        isSuccess: true,
        refetch: jest.fn(),
        remove: jest.fn(),
        status: 'success',
    };
}

function loadingResult<T>(): QueryObserverLoadingResult<T> {
    return {
        ...successResult<T | undefined>(undefined),
        data: undefined,
        refetch: jest.fn(),
        isFetched: false,
        isFetchedAfterMount: false,
        isFetching: true,
        isLoading: true,
        isSuccess: false,
        status: 'loading',
    };
}

function errorResult<T>(): QueryObserverLoadingErrorResult<T> {
    return {
        ...loadingResult<T>(),
        error: new Error('Request failed'),
        isError: true,
        isFetching: false,
        isLoading: false,
        isLoadingError: true,
        status: 'error',
    };
}

describe('InsightsScreen', () => {
    beforeAll(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-09-29T12:00:00Z'));
    });

    afterAll(() => {
        jest.useRealTimers();
    });

    beforeEach(() => {
        mockedUseInsightsPace.mockReset();
        mockedUseInsightsStats.mockReset();
        mockedUseInsightsYearly.mockReset();
        mockedUseUserInfo.mockReset();

        mockedUseUserInfo.mockReturnValue(successResult({
            fullName: 'Vigneash Sundararajan',
            email: 'v@example.com',
            IsPermanentResident: true,
            PrGrantedOn: '2022-03-15',
        }));

        mockedUseInsightsStats.mockReturnValue(successResult({
            longestStreakDays: 214,
            totalTrips: 14,
            avgTripDays: 21,
            longestTripDays: 42,
        }));

        mockedUseInsightsYearly.mockReturnValue(successResult([
            { year: 2022, prDays: 0, prePrDays: 186 },
            { year: 2023, prDays: 0, prePrDays: 235 },
            { year: 2024, prDays: 70, prePrDays: 48 },
            { year: 2025, prDays: 348, prePrDays: 0 },
            { year: 2026, prDays: 142, prePrDays: 0 },
        ]));

        mockedUseInsightsPace.mockReturnValue(successResult({
            avgDaysPerMonth: 26,
            projectedEligibleDate: '2027-03-01',
            ifYouStayPutDate: '2026-11-08',
        }));
    });

    test('renders screen with pace and stats data', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<InsightsScreen />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders screen with already-eligible pace data', async () => {
        mockedUseInsightsPace.mockReturnValue(successResult({
            avgDaysPerMonth: 28,
            projectedEligibleDate: null,
            ifYouStayPutDate: null,
        }));

        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<InsightsScreen />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders error message when pace query fails', async () => {
        mockedUseInsightsPace.mockReturnValue(errorResult());

        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<InsightsScreen />);
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('does not claim eligibility while the pace request is loading', async () => {
        mockedUseInsightsPace.mockReturnValue(loadingResult());
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<InsightsScreen />);
        });

        expect(tree!.root.findAllByType(PaceCard)).toHaveLength(0);
        expect(tree!.root.findAllByProps({ testID: 'insights-pace-loading' }).length)
            .toBeGreaterThan(0);

        await ReactTestRenderer.act(() => {
            tree!.unmount();
        });
    });

    test('shows loading placeholders for yearly data and statistics', async () => {
        mockedUseInsightsYearly.mockReturnValue(loadingResult());
        mockedUseInsightsStats.mockReturnValue(loadingResult());
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<InsightsScreen />);
        });

        expect(tree!.root.findAllByType(YearlyBarsChart)).toHaveLength(0);
        expect(tree!.root.findAllByType(StatTilesGrid)).toHaveLength(0);
        expect(tree!.root.findAllByProps({ testID: 'insights-yearly-loading' }).length)
            .toBeGreaterThan(0);
        expect(tree!.root.findAllByProps({ testID: 'insights-stats-loading' }).length)
            .toBeGreaterThan(0);

        await ReactTestRenderer.act(() => {
            tree!.unmount();
        });
    });

    test.each([
        {
            query: 'yearly data',
            fail: () => mockedUseInsightsYearly.mockReturnValue(errorResult()),
            message: 'Unable to load yearly presence data.',
            component: YearlyBarsChart,
        },
        {
            query: 'statistics',
            fail: () => mockedUseInsightsStats.mockReturnValue(errorResult()),
            message: 'Unable to load travel statistics.',
            component: StatTilesGrid,
        },
    ])('shows an error when $query fails', async ({ fail, message, component }) => {
        fail();
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(<InsightsScreen />);
        });

        expect(tree!.root.findAllByType(component)).toHaveLength(0);
        expect(tree!.root.findAllByProps({ children: message }).length)
            .toBeGreaterThan(0);

        await ReactTestRenderer.act(() => {
            tree!.unmount();
        });
    });
});
