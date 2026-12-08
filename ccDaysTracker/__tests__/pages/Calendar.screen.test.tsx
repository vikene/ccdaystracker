/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import type { LayoutChangeEvent } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SummaryCard } from '@/components/calendar';
import CalendarScreen from '@/pages/Calendar.screen';
import type { RootStackParamList } from '@/pages/Home.screen';
import { useCalendar } from '@/hooks/useCalendar';
import { useUserInfo } from '@/hooks/useUserInfo';

const mockInvalidateQueries = jest.fn();
jest.mock('react-query', () => ({
    ...jest.requireActual('react-query'),
    useQueryClient: () => ({
        invalidateQueries: mockInvalidateQueries,
    }),
}));

jest.mock('@/hooks/useCalendar');
jest.mock('@/hooks/useUserInfo');

const mockedUseCalendar = jest.mocked(useCalendar);
const mockedUseUserInfo = jest.mocked(useUserInfo);
const navigation = {
    navigate: jest.fn(),
} as unknown as NativeStackNavigationProp<RootStackParamList, 'Home'>;
const summaryLayoutEvent = {
    nativeEvent: {
        layout: { x: 0, y: 0, width: 320, height: 132 },
    },
} as LayoutChangeEvent;

function createCalendarDays(length: number) {
    return Array.from({ length }, (_, index) =>
        index % 3 === 0 ? 'in' : index % 3 === 1 ? 'travel' : 'out',
    ) as Array<'in' | 'travel' | 'out'>;
}

beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-25T12:00:00Z'));
});

afterAll(() => {
    jest.useRealTimers();
});

beforeEach(() => {
    mockedUseUserInfo.mockReturnValue({
        data: {
            fullName: 'Vigneash Sundararajan',
            email: 'v@example.com',
            IsPermanentResident: true,
            PrGrantedOn: '2020-03-15',
        },
    } as ReturnType<typeof useUserInfo>);
    mockedUseCalendar.mockReturnValue({
        isLoading: false,
        isError: false,
        data: {
            year: 2026,
            days: createCalendarDays(365),
            inCanadaCount: 2,
            totalRecordedDays: 3,
        },
    } as ReturnType<typeof useCalendar>);
});

test('Calendar screen binds the current-year response', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<CalendarScreen navigation={navigation} />);
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByType(SummaryCard)
            .find(node => typeof node.props.onLayout === 'function')
            .props.onLayout(summaryLayoutEvent);
    });

    expect(mockedUseCalendar).toHaveBeenCalledWith(2026);
    expect(tree!.toJSON()).toMatchSnapshot();
});

test('Calendar screen requests a newly selected year', async () => {
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<CalendarScreen navigation={navigation} />);
    });

    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ accessibilityLabel: 'Show 2027' }).props.onPress();
    });

    expect(mockedUseCalendar).toHaveBeenLastCalledWith(2027);
});

test('Calendar screen renders month skeletons while loading', async () => {
    mockedUseCalendar.mockReturnValue({
        isLoading: true,
        isError: false,
        data: undefined,
    } as ReturnType<typeof useCalendar>);

    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<CalendarScreen navigation={navigation} />);
    });

    expect(tree!.root.findAllByProps({ testID: 'month-skeleton' }).length).toBeGreaterThanOrEqual(12);
});

test('Calendar screen pull-to-refresh invalidates calendar and userInfo queries', async () => {
    mockInvalidateQueries.mockClear();
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<CalendarScreen navigation={navigation} />);
    });

    const refreshControl = tree!.root.findByProps({ tintColor: '#d8232a' });
    expect(refreshControl).toBeDefined();

    await ReactTestRenderer.act(async () => {
        await refreshControl.props.onRefresh();
    });

    expect(mockInvalidateQueries).toHaveBeenCalledWith({ queryKey: ['calendar', 2026] });
    expect(mockInvalidateQueries).toHaveBeenCalledWith({ queryKey: ['userInfo'] });
});