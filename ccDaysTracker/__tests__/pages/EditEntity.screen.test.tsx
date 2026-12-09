import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import DatePicker from 'react-native-date-picker';
import EditEntityScreen from '@/pages/EditEntity.screen';

const mockMutate = jest.fn();
let tree: ReactTestRenderer.ReactTestRenderer | undefined;

jest.mock('react-native-date-picker');
jest.mock('react-query', () => ({
    ...jest.requireActual('react-query'),
    useQueryClient: () => ({ invalidateQueries: jest.fn() }),
    useMutation: () => ({
        isLoading: false,
        isError: false,
        isSuccess: false,
        mutate: mockMutate,
    }),
}));
jest.mock('@react-navigation/native', () => ({
    ...jest.requireActual('@react-navigation/native'),
    useRoute: () => ({
        key: 'trip',
        name: 'EditEntity',
        params: {
            TripUniqueId: 'trip-id',
            data: {
                ArrivalInCanadaDate: '2026-01-01',
                DepartedCanadaOnDate: '2026-02-01',
                Destination: 'Italy',
                ReasonForTravel: 'Holiday',
                IsPermanentResident: true,
            },
        },
    }),
}));

beforeEach(async () => {
    jest.clearAllMocks();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <EditEntityScreen navigation={{ navigate: jest.fn() }} />,
        );
    });
});

afterEach(async () => {
    await ReactTestRenderer.act(() => {
        tree?.unmount();
    });
    tree = undefined;
    jest.restoreAllMocks();
});

test('clearing departure submits an open trip without losing other fields', async () => {
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ label: 'Departed from Canada' }).props.rightIcon.onPress();
    });
    expect(tree!.root.findByProps({ label: 'Departed from Canada' }).props.value)
        .toBe('Not set');
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ title: 'Update Trip' }).props.onPress();
    });

    expect(mockMutate).toHaveBeenCalledWith({
        TripUniqueId: 'trip-id',
        ArrivedInCanadaOn: '2026-01-01',
        DepartedCanadaOn: undefined,
        Destination: 'Italy',
        ReasonForTravel: 'Holiday',
        IsPermanentResident: true,
    });
});

test('arrival after departure remains invalid', async () => {
    await ReactTestRenderer.act(() => {
        tree!.root.findAllByType(DatePicker)[0].props.onConfirm(new Date(2026, 2, 1));
    });
    await ReactTestRenderer.act(() => {
        tree!.root.findByProps({ title: 'Update Trip' }).props.onPress();
    });

    expect(Alert.alert).toHaveBeenCalledWith('Arrival date cannot be after departure date');
    expect(mockMutate).not.toHaveBeenCalled();
});
