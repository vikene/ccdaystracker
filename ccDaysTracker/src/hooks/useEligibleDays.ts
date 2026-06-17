import { useQuery, UseQueryResult } from 'react-query';
import agent from '../../agent';
import { EligibleDaysDto } from '@/DTOs/incoming/eligibleDays.dto';

/** React Query cache key shared with screens that invalidate this data. */
export const ELIGIBLE_DAYS_QUERY_KEY = 'eligibleDays';

/**
 * Fetches the dashboard eligible-days payload. Thin wrapper over the shared
 * `eligibleDays` query so screens can consume strongly-typed data without
 * duplicating the fetcher.
 */
export function useEligibleDays(): UseQueryResult<EligibleDaysDto> {
    return useQuery<EligibleDaysDto>(ELIGIBLE_DAYS_QUERY_KEY, () =>
        agent.TravelLog.getEligibleDays(),
    );
}

export default useEligibleDays;
