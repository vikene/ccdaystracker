/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
    destinationToFlag,
    RecentTripRow,
    sortTripsDesc,
    tripBadgeLabel,
    tripBadgeVariant,
    tripSubtitle,
    tripTitle,
    type TravelLogEvent,
} from '@/components/dashboard';

const baseTrip: TravelLogEvent = {
    TripUniqueId: 'trip-1',
    Destination: 'United States',
    ReasonForTravel: 'Work',
    ArrivalInCanadaDate: '2026-02-04',
    DepartedCanadaOnDate: '2026-02-14',
    Days: 10,
    IsPermanentResident: true,
};

describe('RecentTripsList helpers', () => {
    test('destinationToFlag covers required countries and fallback', () => {
        expect(destinationToFlag('Canada')).toBe('🇨🇦');
        expect(destinationToFlag('USA')).toBe('🇺🇸');
        expect(destinationToFlag('United States')).toBe('🇺🇸');
        expect(destinationToFlag('India')).toBe('🇮🇳');
        expect(destinationToFlag('Italy')).toBe('🇮🇹');
        expect(destinationToFlag('Mexico')).toBe('🇲🇽');
        expect(destinationToFlag('UK')).toBe('🇬🇧');
        expect(destinationToFlag('Unknownland')).toBe('✈️');
    });

    test('tripBadgeVariant and label resolve pr/tr/open', () => {
        expect(tripBadgeVariant(baseTrip)).toBe('pr');
        expect(tripBadgeLabel(baseTrip)).toBe('PR');

        const prePrTrip = { ...baseTrip, IsPermanentResident: false };
        expect(tripBadgeVariant(prePrTrip)).toBe('tr');
        expect(tripBadgeLabel(prePrTrip)).toBe('Pre-PR');

        const openTrip = { ...baseTrip, DepartedCanadaOnDate: undefined };
        expect(tripBadgeVariant(openTrip)).toBe('open');
        expect(tripBadgeLabel(openTrip)).toBe('Open');
    });

    test('open trip subtitle uses Since date', () => {
        const openTrip = {
            ...baseTrip,
            DepartedCanadaOnDate: undefined,
            ArrivalInCanadaDate: '2026-05-30',
        };
        expect(tripSubtitle(openTrip)).toBe('Since May 30, 2026');
        expect(tripTitle(openTrip)).toBe('Currently outside Canada');
    });

    test('sortTripsDesc orders trips by most recent date first', () => {
        const olderClosed: TravelLogEvent = {
            ...baseTrip,
            TripUniqueId: 'old',
            ArrivalInCanadaDate: '2023-01-18',
            DepartedCanadaOnDate: '2023-05-27',
        };
        const newerClosed: TravelLogEvent = {
            ...baseTrip,
            TripUniqueId: 'new',
            ArrivalInCanadaDate: '2026-02-04',
            DepartedCanadaOnDate: '2026-02-14',
        };
        const newestOpen: TravelLogEvent = {
            ...baseTrip,
            TripUniqueId: 'open',
            ArrivalInCanadaDate: '2026-05-30',
            DepartedCanadaOnDate: undefined,
        };

        const sorted = sortTripsDesc([olderClosed, newerClosed, newestOpen]);
        expect(sorted.map((trip) => trip.TripUniqueId)).toEqual([
            'open',
            'new',
            'old',
        ]);
    });
});

describe('RecentTripRow snapshots', () => {
    test('renders PR row', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <RecentTripRow trip={baseTrip} onPress={() => { }} />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders Pre-PR row', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <RecentTripRow
                    trip={{
                        ...baseTrip,
                        TripUniqueId: 'trip-2',
                        Destination: 'India',
                        ReasonForTravel: 'Family',
                        IsPermanentResident: false,
                        Days: 130,
                        ArrivalInCanadaDate: '2023-01-18',
                        DepartedCanadaOnDate: '2023-05-27',
                    }}
                    onPress={() => { }}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });

    test('renders Open row', async () => {
        let tree: ReactTestRenderer.ReactTestRenderer;
        await ReactTestRenderer.act(() => {
            tree = ReactTestRenderer.create(
                <RecentTripRow
                    trip={{
                        ...baseTrip,
                        TripUniqueId: 'trip-3',
                        Destination: 'Unknownland',
                        ReasonForTravel: 'Personal',
                        IsPermanentResident: false,
                        Days: 8,
                        ArrivalInCanadaDate: '2026-05-30',
                        DepartedCanadaOnDate: undefined,
                    }}
                    onPress={() => { }}
                />,
            );
        });
        expect(tree!.toJSON()).toMatchSnapshot();
    });
});

test('RecentTripRow press forwards TripUniqueId', async () => {
    const onPress = jest.fn();
    let tree: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <RecentTripRow trip={baseTrip} onPress={onPress} />,
        );
    });

    const pressable = tree!.root.findByProps({ accessibilityRole: 'button' });
    await ReactTestRenderer.act(() => {
        pressable.props.onPress();
    });

    expect(onPress).toHaveBeenCalledWith('trip-1');
});
