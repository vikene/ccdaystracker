import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Dialog } from '@rneui/themed';
import DatePicker from 'react-native-date-picker';
import agent from '../../../agent';
import { CitizenshipGroup } from '@/components/profile';
import type { UserInfoDto } from '@/DTOs/incoming/userInfo.dto';

jest.mock('react-native-date-picker');

const originalProfile: UserInfoDto = {
    fullName: 'Test User',
    email: 'user@example.com',
    IsPermanentResident: true,
    PrGrantedOn: '2024-03-15',
    ApplicationTargetDate: '2027-01-01',
};
let serverProfile: UserInfoDto;
let queryClient: QueryClient;
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

beforeAll(() => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 5, 25));
});

afterAll(() => {
    jest.useRealTimers();
});

beforeEach(() => {
    serverProfile = { ...originalProfile };
    queryClient = new QueryClient({
        defaultOptions: { queries: { staleTime: Infinity, cacheTime: Infinity, retry: false } },
    });
    queryClient.setQueryData('userInfo', serverProfile);
    jest.spyOn(agent.User, 'getCurrentUserInfo').mockImplementation(async () => serverProfile);
    jest.spyOn(agent.User, 'updateUserInfo').mockImplementation(async next => {
        serverProfile = next;
        return next;
    });
});

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
    queryClient.clear();
    jest.clearAllTimers();
    jest.restoreAllMocks();
});

async function chooseTargetDate() {
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <QueryClientProvider client={queryClient}>
                <CitizenshipGroup />
            </QueryClientProvider>,
        );
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ label: 'Application target date' }).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
        tree!.root.findByType(DatePicker).props.onConfirm(new Date(2027, 2, 1));
        await jest.advanceTimersByTimeAsync(0);
    });
}

test('saving a citizenship date preserves the other profile fields', async () => {
    await chooseTargetDate();
    expect(agent.User.updateUserInfo).toHaveBeenCalledWith({
        ...originalProfile,
        ApplicationTargetDate: '2027-03-01',
    });
    expect(queryClient.getQueryData<UserInfoDto>('userInfo')?.ApplicationTargetDate)
        .toBe('2027-03-01');
});

test('a failed date save restores cached values and reports the error', async () => {
    jest.mocked(agent.User.updateUserInfo).mockRejectedValueOnce(new Error('Save failed'));
    await chooseTargetDate();

    expect(queryClient.getQueryData<UserInfoDto>('userInfo')).toEqual(originalProfile);
    expect(tree!.root.findByType(Dialog).props.isVisible).toBe(true);
});
