import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { activityService, type ActivityQuery } from '../services/activity.service';

export const useActivity = (query: ActivityQuery) => useQuery({ queryKey: ['activity', query], queryFn: ({ signal }) => activityService.list(query, signal), staleTime: 0, placeholderData: keepPreviousData });
