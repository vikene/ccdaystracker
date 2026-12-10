import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from 'react-query';
import { GlobalFab } from '@/components/dashboard';
import type { EligibleDaysDto } from '@/DTOs/incoming/eligibleDays.dto';
import DashboardScreen from '@/pages/Dashboard.screen';

jest.mock('@/components/dashboard', () => ({
    ...jest.requireActual('@/components/dashboard'),
    GreetingHeader: () => null,
    HeroProgressCard: () => null,
    StatusPills: () => null,
    BreakdownStatCards: () => null,
    RecentTripsList: () => null,
}));

let queryClient: QueryClient;
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

beforeEach(() => {
    queryClient = new QueryClient({
        defaultOptions: { queries: { staleTime: Infinity, cacheTime: Infinity } },
    });
    queryClient.setQueryData<EligibleDaysDto>('eligibleDays', {
        EligibleDays: 500,
        NonPrDays: 0,
        PrDays: 500,
        TotalCredited: 500,
        Required: 1095,
        DaysRemaining: 595,
        ProgressPct: 46,
    });
});

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
    queryClient.clear();
});

async function renderDashboard(showGlobalFab?: boolean) {
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <QueryClientProvider client={queryClient}>
                <DashboardScreen
                    navigation={{ navigate: jest.fn() }}
                    setHasTokenExpired={jest.fn()}
                    showGlobalFab={showGlobalFab}
                />
            </QueryClientProvider>,
        );
    });
    return tree!;
}

test('Dashboard keeps quick-add outside the scrollable content when enabled', async () => {
    const rendered = await renderDashboard(true);
    expect(rendered.root.findByType(SafeAreaView).props.edges)
        .toEqual(['top', 'left', 'right']);
    expect(rendered.root.findByType(ScrollView).props.contentInsetAdjustmentBehavior)
        .toBe('never');
    expect(rendered.root.findAllByType(GlobalFab)).toHaveLength(1);
    expect(rendered.root.findByType(ScrollView).findAllByType(GlobalFab))
        .toHaveLength(0);
});

test('Dashboard does not show quick-add unless enabled by its host', async () => {
    const rendered = await renderDashboard();
    expect(rendered.root.findAllByType(GlobalFab)).toHaveLength(0);
});