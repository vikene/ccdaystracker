import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient } from 'react-query';
import RecordArrivalScreen from '@/pages/RecordArrival.screen';
import RecordDepartureScreen from '@/pages/RecordDeparture.screen';
import EditEntityScreen from '@/pages/EditEntity.screen';
import ViewEntryScreen from '@/pages/ViewEntry.screen';

let mockQueryClient: QueryClient;
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

jest.mock('react-native-date-picker');
jest.mock('react-query', () => ({
    ...jest.requireActual('react-query'),
    useQueryClient: () => mockQueryClient,
    useMutation: () => ({
        isLoading: false,
        isError: false,
        isSuccess: true,
        reset: jest.fn(),
    }),
    useQuery: () => ({
        isLoading: false,
        isError: false,
        isSuccess: false,
    }),
}));
jest.mock('@react-navigation/native', () => ({
    ...jest.requireActual('@react-navigation/native'),
    useRoute: () => ({
        key: 'trip',
        name: 'Trip',
        params: {
            TripUniqueId: 'trip-id',
            data: {
                ArrivalInCanadaDate: '2026-01-01',
                DepartedCanadaOnDate: '2026-02-01',
                IsPermanentResident: true,
            },
        },
    }),
}));

beforeEach(() => {
    mockQueryClient = new QueryClient();
    mockQueryClient.setQueryData(['calendar', 2025], { year: 2025 });
    mockQueryClient.setQueryData(['calendar', 2026], { year: 2026 });
    mockQueryClient.setQueryData(['insightsPace'], { avgDaysPerMonth: 20 });
    mockQueryClient.setQueryData(['insightsStats'], { totalTrips: 1 });
    mockQueryClient.setQueryData(['insightsYearly'], [{ year: 2026 }]);
    mockQueryClient.setQueryData(['unrelated'], 'unchanged');
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
    mockQueryClient.clear();
    jest.restoreAllMocks();
});

test.each([
    ['Recording an arrival', RecordArrivalScreen],
    ['Recording a departure', RecordDepartureScreen],
    ['Editing a trip', EditEntityScreen],
    ['Deleting a trip', ViewEntryScreen],
])('%s invalidates Calendar and Insights caches', async (_label, Screen) => {
    const navigation = { navigate: jest.fn(), setOptions: jest.fn() };
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<Screen navigation={navigation} />);
    });

    expect(mockQueryClient.getQueryState(['calendar', 2025])?.isInvalidated)
        .toBe(true);
    expect(mockQueryClient.getQueryState(['calendar', 2026])?.isInvalidated)
        .toBe(true);
    for (const key of ['insightsPace', 'insightsStats', 'insightsYearly']) {
        expect(mockQueryClient.getQueryState([key])?.isInvalidated).toBe(true);
    }
    expect(mockQueryClient.getQueryState(['unrelated'])?.isInvalidated)
        .toBe(false);
});
