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
    TotalCredited: number;
    Required: number;
    DaysRemaining: number;
    ProgressPct: number;
}
