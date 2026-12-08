/** Classification assigned to each calendar day by the backend. */
export type CalendarDayStatus = 'in' | 'travel' | 'out';

/** Payload returned by `GET /travel-log/calendar?year=YYYY`. */
export interface CalendarDto {
    year: number;
    days: CalendarDayStatus[];
    inCanadaCount: number;
    totalRecordedDays: number;
}