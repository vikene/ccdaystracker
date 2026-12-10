import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import DatePicker from 'react-native-date-picker';
import { Button, Switch } from '@rneui/themed';
import type {
    QueryObserverLoadingErrorResult,
    QueryObserverLoadingResult,
    QueryObserverSuccessResult,
} from 'react-query';
import type { UserInfoDto } from '@/DTOs/incoming/userInfo.dto';
import { useUserInfo } from '@/hooks/useUserInfo';
import RecordArrivalScreen from '@/pages/RecordArrival.screen';

const mockMutate = jest.fn();
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

jest.mock('react-native-date-picker');
jest.mock('@/hooks/useUserInfo');
jest.mock('react-query', () => ({
    ...jest.requireActual('react-query'),
    useQueryClient: () => ({ invalidateQueries: jest.fn() }),
    useMutation: () => ({
        isLoading: false,
        isError: false,
        isSuccess: false,
        mutate: mockMutate,
        reset: jest.fn(),
    }),
}));

const mockedUseUserInfo = jest.mocked(useUserInfo);

function successResult(data: UserInfoDto): QueryObserverSuccessResult<UserInfoDto> {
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

function loadingResult(): QueryObserverLoadingResult<UserInfoDto> {
    return {
        ...successResult({
            fullName: '',
            email: '',
            IsPermanentResident: false,
        }),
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

function errorResult(): QueryObserverLoadingErrorResult<UserInfoDto> {
    return {
        ...loadingResult(),
        error: new Error('Request failed'),
        isError: true,
        isFetching: false,
        isLoading: false,
        isLoadingError: true,
        status: 'error',
    };
}

beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 15, 12, 0, 0));
});

afterAll(() => {
    jest.useRealTimers();
});

beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
    jest.restoreAllMocks();
});

test('prefills the switch to true and submits PR status when user holds PR', async () => {
    mockedUseUserInfo.mockReturnValue(
        successResult({
            fullName: 'Test User',
            email: 'test@example.com',
            IsPermanentResident: true,
            PrGrantedOn: null,
        }),
    );

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <RecordArrivalScreen navigation={{ navigate: jest.fn() }} />,
        );
    });

    expect(tree!.root.findByType(Switch).props.value).toBe(true);

    await ReactTestRenderer.act(() => {
        tree!.root.findByType(Button).props.onPress();
    });

    expect(mockMutate).toHaveBeenCalledWith({
        ArrivalInCanadaDate: '2026-06-15',
        IsPermanentResident: true,
    });
});

test('disables submit during cold-cache loading and flips switch once userInfo resolves', async () => {
    mockedUseUserInfo.mockReturnValue(loadingResult());

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <RecordArrivalScreen navigation={{ navigate: jest.fn() }} />,
        );
    });

    expect(tree!.root.findByType(Switch).props.value).toBe(false);
    expect(tree!.root.findByType(Button).props.disabled).toBe(true);

    mockedUseUserInfo.mockReturnValue(
        successResult({
            fullName: 'Test User',
            email: 'test@example.com',
            IsPermanentResident: true,
        }),
    );

    await ReactTestRenderer.act(() => {
        tree!.update(<RecordArrivalScreen navigation={{ navigate: jest.fn() }} />);
    });

    expect(tree!.root.findByType(Switch).props.value).toBe(true);
    expect(tree!.root.findByType(Button).props.disabled).toBe(false);
});

test('adjusts automatic switch state relative to PrGrantedOn when arrival date changes', async () => {
    mockedUseUserInfo.mockReturnValue(
        successResult({
            fullName: 'Test User',
            email: 'test@example.com',
            IsPermanentResident: true,
            PrGrantedOn: '2025-03-15',
        }),
    );

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <RecordArrivalScreen navigation={{ navigate: jest.fn() }} />,
        );
    });

    expect(tree!.root.findByType(Switch).props.value).toBe(true);

    await ReactTestRenderer.act(() => {
        tree!.root.findByType(DatePicker).props.onConfirm(new Date(2024, 10, 1));
    });
    expect(tree!.root.findByType(Switch).props.value).toBe(false);

    await ReactTestRenderer.act(() => {
        tree!.root.findByType(DatePicker).props.onConfirm(new Date(2025, 2, 15));
    });
    expect(tree!.root.findByType(Switch).props.value).toBe(true);
});

test('preserves manual switch override across refetches and date changes', async () => {
    mockedUseUserInfo.mockReturnValue(
        successResult({
            fullName: 'Test User',
            email: 'test@example.com',
            IsPermanentResident: true,
            PrGrantedOn: '2025-03-15',
        }),
    );

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <RecordArrivalScreen navigation={{ navigate: jest.fn() }} />,
        );
    });

    await ReactTestRenderer.act(() => {
        tree!.root.findByType(Switch).props.onValueChange(false);
    });
    expect(tree!.root.findByType(Switch).props.value).toBe(false);

    await ReactTestRenderer.act(() => {
        tree!.update(<RecordArrivalScreen navigation={{ navigate: jest.fn() }} />);
        tree!.root.findByType(DatePicker).props.onConfirm(new Date(2026, 7, 20));
    });

    expect(tree!.root.findByType(Switch).props.value).toBe(false);

    await ReactTestRenderer.act(() => {
        tree!.root.findByType(Button).props.onPress();
    });

    expect(mockMutate).toHaveBeenCalledWith({
        ArrivalInCanadaDate: '2026-08-20',
        IsPermanentResident: false,
    });
});

test('keeps the form usable when userInfo fails to load', async () => {
    mockedUseUserInfo.mockReturnValue(errorResult());

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <RecordArrivalScreen navigation={{ navigate: jest.fn() }} />,
        );
    });

    expect(tree!.root.findByType(Switch).props.value).toBe(false);
    expect(tree!.root.findByType(Button).props.disabled).toBe(false);

    await ReactTestRenderer.act(() => {
        tree!.root.findByType(Switch).props.onValueChange(true);
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByType(Button).props.onPress();
    });

    expect(mockMutate).toHaveBeenCalledWith({
        ArrivalInCanadaDate: '2026-06-15',
        IsPermanentResident: true,
    });
});
