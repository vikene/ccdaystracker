import React from 'react';
import { ScrollView } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from 'react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AccountGroup } from '@/components/profile';
import ProfileScreen from '@/pages/Profile.screen';
import agent from '../../agent';

let queryClient: QueryClient;
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

beforeEach(() => {
    queryClient = new QueryClient({
        defaultOptions: { queries: { staleTime: Infinity, cacheTime: Infinity } },
    });
    queryClient.setQueryData('userInfo', {
        fullName: 'Test User',
        email: 'user@example.com',
        IsPermanentResident: true,
    });
});

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
    queryClient.clear();
    jest.restoreAllMocks();
});

async function renderProfile(navigate = jest.fn()) {
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <QueryClientProvider client={queryClient}>
                <ProfileScreen
                    navigation={{ navigate }}
                    setHasTokenExpired={jest.fn()}
                />
            </QueryClientProvider>,
        );
    });
    return tree!;
}

test('Profile leaves bottom safe-area handling to the tabs and keeps Account scrollable', async () => {
    const rendered = await renderProfile();
    const safeArea = rendered.root.findByType(SafeAreaView);
    const scroll = safeArea.findByType(ScrollView);

    expect(safeArea.props.edges).toEqual(['top', 'left', 'right']);
    expect(scroll.props.contentInsetAdjustmentBehavior).toBe('never');
    expect(scroll.findAllByType(AccountGroup)).toHaveLength(1);
    expect(scroll.findAllByProps({ label: 'Log out' }).length).toBeGreaterThan(0);
    expect(scroll.findAllByProps({ label: 'Delete account' }).length).toBeGreaterThan(0);
});

test('Profile Account logout remains usable inside the scrollable area', async () => {
    const navigate = jest.fn();
    const clearToken = jest.spyOn(agent, 'setToken').mockImplementation(() => {});
    const rendered = await renderProfile(navigate);

    await ReactTestRenderer.act(() => {
        rendered.root.findByType(ScrollView)
            .findByProps({ label: 'Log out' }).props.onPress();
    });

    expect(clearToken).toHaveBeenCalledWith('');
    expect(navigate).toHaveBeenCalledWith('Login');
});
