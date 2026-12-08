/**
 * @format
 */

import agent from '../agent';
import type { CalendarDto } from '@/DTOs/incoming/calendar.dto';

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
