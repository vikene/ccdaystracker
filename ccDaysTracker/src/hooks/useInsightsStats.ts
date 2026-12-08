import { useQuery, UseQueryResult } from 'react-query';
import agent from '../../agent';
import type { InsightsStatsDto } from '@/DTOs/incoming/insightsStats.dto';

export const INSIGHTS_STATS_QUERY_KEY = 'insightsStats';

/** Fetches overall residency and trip statistics from /insights/stats. */
export function useInsightsStats(): UseQueryResult<InsightsStatsDto> {
    return useQuery<InsightsStatsDto>(INSIGHTS_STATS_QUERY_KEY, () =>
        agent.Insights.getStats(),
    );
}

export default useInsightsStats;
