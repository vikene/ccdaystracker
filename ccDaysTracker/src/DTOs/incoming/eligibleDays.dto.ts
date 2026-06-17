/**
 * Payload returned by `GET /travel-log/dashboard/eligible-days`.
 *
 * Field names mirror the server response (PascalCase). The redesigned
 * dashboard consumes `TotalCredited`, `Required`, `DaysRemaining` and
 * `ProgressPct`; the remaining fields are retained for existing UI.
 */
export interface EligibleDaysDto {
    EligibleDays: number;
    NonPrDays: number;
    PrDays: number;
    PrePrDaysCredited?: number;
    TotalCredited: number;
    Required: number;
    DaysRemaining: number;
    ProgressPct: number;
    /** ISO date string (YYYY-MM-DD) of the earliest date eligible for permanent residence, or null if already eligible. */
    EarliestEligibleDate?: string | null;
    /** Days in Canada during the current 5-year rolling window. */
    InCanadaDaysCurrentWindow?: number;
    /** ISO date string (YYYY-MM-DD) of the date the user left Canada, or null/undefined if currently in Canada. */
    CurrentlyOutsideSince?: string | null;
}
