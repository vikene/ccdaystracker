/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from 'react-query';
import { AccountGroup } from '@/components/profile';
import agent from '../../../agent';

jest.mock('../../../agent', () => ({
    __esModule: true,
    default: {
        setToken: jest.fn(),
        User: {
            deleteUserAccount: jest.fn(() => Promise.resolve({})),
        },
    },
}));

const mockedAgent = agent as unknown as {
    setToken: jest.Mock;
    User: { deleteUserAccount: jest.Mock };
};

const flush = () => new Promise<void>(resolve => setTimeout(resolve, 0));

const renderGroup = async (navigation: { navigate: jest.Mock }) => {
    const queryClient = new QueryClient();
    let tree: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <QueryClientProvider client={queryClient}>
                <AccountGroup navigation={navigation} />
            </QueryClientProvider>,
        );
    });
    return tree!;
};

beforeEach(() => {
    jest.clearAllMocks();
});

const findByLabel = (
    tree: ReactTestRenderer.ReactTestRenderer,
    label: string,
) =>
    tree.root
        .findAllByProps({ label })
        .find(node => typeof node.props.onPress === 'function');

test('AccountGroup snapshot — normal (logout) and danger (delete) rows', async () => {
    const navigation = { navigate: jest.fn() };
    const tree = await renderGroup(navigation);
    expect(tree.toJSON()).toMatchSnapshot();
});

test('Log out clears the agent token and navigates to Login', async () => {
    const navigation = { navigate: jest.fn() };
    const tree = await renderGroup(navigation);

    const logoutRow = findByLabel(tree, 'Log out');
    await ReactTestRenderer.act(() => {
        logoutRow!.props.onPress();
    });

    expect(mockedAgent.setToken).toHaveBeenCalledWith('');
    expect(navigation.navigate).toHaveBeenCalledWith('Login');
});

test('Delete account confirms, deletes and navigates to Login on success', async () => {
    const navigation = { navigate: jest.fn() };
    const tree = await renderGroup(navigation);

    const deleteRow = findByLabel(tree, 'Delete account');
    await ReactTestRenderer.act(() => {
        deleteRow!.props.onPress();
    });

    const confirmButton = tree.root
        .findAllByProps({ title: 'Delete' })
        .find(node => typeof node.props.onPress === 'function');
    await ReactTestRenderer.act(async () => {
        confirmButton!.props.onPress();
        await flush();
    });

    expect(mockedAgent.User.deleteUserAccount).toHaveBeenCalledTimes(1);
    expect(navigation.navigate).toHaveBeenCalledWith('Login');
});
