import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Input } from '@rneui/themed';
import type { UseQueryResult } from 'react-query';
import type { UserInfoDto } from '@/DTOs/incoming/userInfo.dto';
import EditProfileScreen from '@/pages/EditProfile.screen';

const mockRefetch = jest.fn();
const mockUpdate = jest.fn();
const profile: UserInfoDto = {
    fullName: 'Test User',
    email: 'user@example.com',
    IsPermanentResident: true,
    PrGrantedOn: '2024-03-15',
    ApplicationTargetDate: '2027-03-01',
};
let mockQuery: Pick<
    UseQueryResult<UserInfoDto>,
    'data' | 'isLoading' | 'isError' | 'isSuccess' | 'refetch'
> = {
    data: profile,
    isLoading: false,
    isError: false,
    isSuccess: true,
    refetch: mockRefetch,
};
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

jest.mock('react-query', () => ({
    ...jest.requireActual('react-query'),
    useQuery: () => mockQuery,
    useQueryClient: () => ({ invalidateQueries: jest.fn() }),
    useMutation: () => ({ isLoading: false, mutate: mockUpdate }),
}));

beforeEach(() => {
    jest.clearAllMocks();
    mockQuery = {
        data: profile,
        isLoading: false,
        isError: false,
        isSuccess: true,
        refetch: mockRefetch,
    };
});

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
});

test('a failed profile load blocks editing and offers retry', async () => {
    mockQuery = { ...mockQuery, data: undefined, isError: true, isSuccess: false };
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <EditProfileScreen navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />,
        );
    });

    expect(tree!.root.findAllByType(Input)).toHaveLength(0);
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ title: 'Retry' }).props.onPress();
    });

    expect(mockRefetch).toHaveBeenCalledTimes(1);
    expect(mockUpdate).not.toHaveBeenCalled();
});

test('saving personal information preserves residency and citizenship dates', async () => {
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <EditProfileScreen navigation={{ navigate: jest.fn(), goBack: jest.fn() }} />,
        );
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ label: 'Full name' }).props.onChangeText('Updated User');
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ title: 'Save changes' }).props.onPress();
    });

    expect(mockUpdate).toHaveBeenCalledWith({ ...profile, fullName: 'Updated User' });
});
