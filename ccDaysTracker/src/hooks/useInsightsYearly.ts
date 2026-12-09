import { useQuery, UseQueryResult } from 'react-query';
import agent from '../../agent';
import type { InsightsYearlyDto } from '@/DTOs/incoming/insightsYearly.dto';

export const INSIGHTS_YEARLY_QUERY_KEY = 'insightsYearly';

/** Fetches yearly days breakdown (PR vs pre-PR) for the last 5 years from /insights/yearly. */
export function useInsightsYearly(): UseQueryResult<InsightsYearlyDto[]> {
    return useQuery<InsightsYearlyDto[]>(INSIGHTS_YEARLY_QUERY_KEY, () =>
        agent.Insights.getYearly(),
    );
}

export default useInsightsYearly;
