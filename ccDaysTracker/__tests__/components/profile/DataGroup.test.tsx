/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from 'react-query';
import { DataGroup } from '../../../src/components/profile/DataGroup';
import { Alert, Share } from 'react-native';
import agent from '../../../agent';

jest.mock('../../../agent', () => ({
    TravelLog: {
        emailCSVBackup: jest.fn().mockResolvedValue({}),
        getTravelLogs: jest.fn().mockResolvedValue([]),
    }
}));

describe('DataGroup', () => {
    let queryClient: QueryClient;

    beforeEach(() => {
        queryClient = new QueryClient({
            defaultOptions: { queries: { retry: false } },
        });
        jest.spyOn(Share, 'share').mockResolvedValue({
            action: Share.sharedAction,
            activityType: undefined,
        });
        jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    });

    afterEach(() => {
        queryClient.clear();
        jest.clearAllMocks();
        jest.restoreAllMocks();
    });

    it('renders correctly', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <QueryClientProvider client={queryClient}>
                    <DataGroup />
                </QueryClientProvider>
            );
        });

        expect(tree!.toJSON()).toMatchSnapshot();
    });

    it('exports CSV formatted correctly when getTravelLogs returns { Events }', async () => {
        const mockedAgent = require('../../../agent');
        mockedAgent.TravelLog.getTravelLogs.mockResolvedValueOnce({
            Events: [
                {
                    TripUniqueId: 'trip-1',
                    ArrivalInCanadaDate: '2026-02-04',
                    DepartedCanadaOnDate: '2026-02-14',
                    Days: 10,
                    Destination: 'United States',
                    ReasonForTravel: 'Work, meeting',
                    IsPermanentResident: true,
                },
            ],
        });

        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <QueryClientProvider client={queryClient}>
                    <DataGroup />
                </QueryClientProvider>
            );
        });

        const exportRow = tree!.root
            .findAllByProps({ label: 'Export CSV' })
            .find(node => typeof node.props.onPress === 'function');

        await ReactTestRenderer.act(async () => {
            exportRow!.props.onPress();
        });

        expect(mockedAgent.TravelLog.getTravelLogs).toHaveBeenCalled();
        expect(Share.share).toHaveBeenCalledWith({
            message:
                'TripUniqueId,Arrival,Departure,Days,Destination,Reason,IsPermanentResident\n' +
                'trip-1,2026-02-04,2026-02-14,10,United States,"Work, meeting",true\n',
            title: 'Trip History Export',
        });
    });

    test.each([
        { name: 'missing payload', response: undefined },
        { name: 'missing events', response: {} },
        { name: 'non-array events', response: { Events: 'invalid' } },
        { name: 'invalid event', response: { Events: [{}] } },
    ])('reports an error instead of sharing a backup for $name', async ({ response }) => {
        jest.mocked(agent.TravelLog.getTravelLogs).mockResolvedValueOnce(response);
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <QueryClientProvider client={queryClient}>
                    <DataGroup />
                </QueryClientProvider>,
            );
        });

        await ReactTestRenderer.act(async () => {
            await tree!.root.findByProps({ label: 'Export CSV' }).props.onPress();
        });

        expect(Share.share).not.toHaveBeenCalled();
        expect(Alert.alert).toHaveBeenCalledWith(
            'Error',
            expect.stringContaining('Failed to export CSV:'),
        );

        await ReactTestRenderer.act(() => {
            tree!.unmount();
        });
    });
});
