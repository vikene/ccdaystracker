/**
 * @format
 */

import agent from '../agent';
import type { CalendarDto } from '@/DTOs/incoming/calendar.dto';
import type { InsightsPaceDto } from '@/DTOs/incoming/insightsPace.dto';
import type { InsightsStatsDto } from '@/DTOs/incoming/insightsStats.dto';
import type { InsightsYearlyDto } from '@/DTOs/incoming/insightsYearly.dto';

const originalFetch = globalThis.fetch;
const fetchMock = jest.fn();

beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
    agent.removeToken();
});

afterAll(() => {
    globalThis.fetch = originalFetch;
});

test('getCalendar requests and returns the selected year', async () => {
    const calendar: CalendarDto = {
        year: 2026,
        days: ['in', 'travel', 'out'],
        inCanadaCount: 2,
        totalRecordedDays: 3,
    };
    fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        text: jest.fn().mockResolvedValue(JSON.stringify(calendar)),
    });

    await expect(agent.TravelLog.getCalendar(2026)).resolves.toEqual(calendar);
    expect(fetchMock).toHaveBeenCalledWith(
        'https://stage-trackerbackend.onrender.com/travel-log/calendar?year=2026',
        { method: 'GET', headers: {} },
    );
});

test('Insights.getPace requests /insights/pace and returns pace data', async () => {
    const paceData: InsightsPaceDto = {
        avgDaysPerMonth: 26,
        projectedEligibleDate: '2027-03-01',
        ifYouStayPutDate: '2026-11-08',
    };
    fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        text: jest.fn().mockResolvedValue(JSON.stringify(paceData)),
    });

    await expect(agent.Insights.getPace()).resolves.toEqual(paceData);
    expect(fetchMock).toHaveBeenCalledWith(
        'https://stage-trackerbackend.onrender.com/insights/pace',
        { method: 'GET', headers: {} },
    );
});

test('Insights.getStats requests /insights/stats and returns stats data', async () => {
    const statsData: InsightsStatsDto = {
        longestStreakDays: 214,
        totalTrips: 14,
        avgTripDays: 21,
        longestTripDays: 42,
    };
    fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        text: jest.fn().mockResolvedValue(JSON.stringify(statsData)),
    });

    await expect(agent.Insights.getStats()).resolves.toEqual(statsData);
    expect(fetchMock).toHaveBeenCalledWith(
        'https://stage-trackerbackend.onrender.com/insights/stats',
        { method: 'GET', headers: {} },
    );
});

test('Insights.getYearly requests /insights/yearly and returns yearly data', async () => {
    const yearlyData: InsightsYearlyDto[] = [
        { year: 2022, prDays: 0, prePrDays: 186 },
        { year: 2023, prDays: 0, prePrDays: 235 },
        { year: 2024, prDays: 70, prePrDays: 48 },
        { year: 2025, prDays: 348, prePrDays: 0 },
        { year: 2026, prDays: 142, prePrDays: 0 },
    ];
    fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        text: jest.fn().mockResolvedValue(JSON.stringify(yearlyData)),
    });

    await expect(agent.Insights.getYearly()).resolves.toEqual(yearlyData);
    expect(fetchMock).toHaveBeenCalledWith(
        'https://stage-trackerbackend.onrender.com/insights/yearly',
        { method: 'GET', headers: {} },
    );
});