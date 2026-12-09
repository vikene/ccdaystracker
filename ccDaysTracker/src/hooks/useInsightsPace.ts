import { useQuery, UseQueryResult } from 'react-query';
import agent from '../../agent';
import type { InsightsPaceDto } from '@/DTOs/incoming/insightsPace.dto';

export const INSIGHTS_PACE_QUERY_KEY = 'insightsPace';

/** Fetches pace predictions and streak statistics from /insights/pace. */
export function useInsightsPace(): UseQueryResult<InsightsPaceDto> {
    return useQuery<InsightsPaceDto>(INSIGHTS_PACE_QUERY_KEY, () =>
        agent.Insights.getPace(),
    );
}

export default useInsightsPace;
