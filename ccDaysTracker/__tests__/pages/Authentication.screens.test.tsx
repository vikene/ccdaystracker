import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import LoginScreen from '@/pages/Login.screen';
import RegisterScreen from '@/pages/Register.screen';

const mockMutate = jest.fn();
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

jest.mock('react-query', () => ({
    ...jest.requireActual('react-query'),
    useQueryClient: () => ({ resetQueries: jest.fn() }),
    useMutation: () => ({ isLoading: false, mutate: mockMutate }),
}));
jest.mock('@/Storage/mmkvStorageUtil', () => ({
    useStorage: () => ['', jest.fn()],
}));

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

async function fillForm(
    Screen: typeof LoginScreen | typeof RegisterScreen,
    email: string,
) {
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(<Screen navigation={{ navigate: jest.fn() }} />);
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ label: 'Email' }).props.onChangeText(email);
        tree!.root.findByProps({ label: 'Password' }).props.onChangeText('test-password');
        tree!.root.findAllByProps({ label: 'Full name' }).forEach(input => {
            input.props.onChangeText('Test User');
        });
    });
}

const screens = [
    { name: 'Login', Screen: LoginScreen, button: 'Log In' },
    { name: 'Register', Screen: RegisterScreen, button: 'Create Account' },
];

test.each(screens)('$name submits the expected account fields', async ({ name, Screen, button }) => {
    await fillForm(Screen, 'USER@example.com');
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ title: button }).props.onPress();
    });

    expect(mockMutate).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'test-password',
        ...(name === 'Register' ? { fullName: 'Test User', IsPermanentResident: false } : {}),
    });
});

test.each(screens)('$name retains email validation after the redesign', async ({ Screen, button }) => {
    await fillForm(Screen, 'invalid-email');
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ title: button }).props.onPress();
    });

    expect(Alert.alert).toHaveBeenCalledWith('Please enter a valid email');
    expect(mockMutate).not.toHaveBeenCalled();
});
