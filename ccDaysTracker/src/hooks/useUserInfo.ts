import { useQuery, UseQueryResult } from 'react-query';
import agent from '../../agent';
import { UserInfoDto } from '@/DTOs/incoming/userInfo.dto';

/** React Query cache key shared with screens that read/update user info. */
export const USER_INFO_QUERY_KEY = 'userInfo';

/**
 * Fetches the current user's profile. Thin wrapper over the shared `userInfo`
 * query so screens can consume strongly-typed data without duplicating the
 * fetcher.
 */
export function useUserInfo(): UseQueryResult<UserInfoDto> {
    return useQuery<UserInfoDto>(USER_INFO_QUERY_KEY, () =>
        agent.User.getCurrentUserInfo(),
    );
}

export default useUserInfo;
