import { useQuery, UseQueryResult } from 'react-query';
import agent from '../../agent';
import type { CalendarDto } from '@/DTOs/incoming/calendar.dto';

export const CALENDAR_QUERY_KEY = 'calendar';

/** Fetches the backend calendar classification for one year. */
export function useCalendar(year: number): UseQueryResult<CalendarDto> {
    return useQuery<CalendarDto>([CALENDAR_QUERY_KEY, year], () =>
        agent.TravelLog.getCalendar(year),
    );
}

export default useCalendar;