import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { releasesService, type ReleaseRequest } from '../services/releases.service';

export const useReleases = () => useQuery({ queryKey: ['releases', 'list'], queryFn: ({ signal }) => releasesService.list(signal) });

export const useRelease = (id: string) => useQuery({ queryKey: ['releases', 'one', id], queryFn: ({ signal }) => releasesService.get(id, signal) });

/** Every change is written into the activity too. */
function useChange<Request, Answer>(change: (request: Request) => Promise<Answer>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: async () => {
      void client.invalidateQueries({ queryKey: ['activity'] });
      await client.invalidateQueries({ queryKey: ['releases'], refetchType: 'none' });
    },
  });
}
export const useSaveRelease = (id?: string) => useChange((request: ReleaseRequest) => releasesService.save(id, request));
export const usePublishRelease = (id: string) => useChange((day: string) => releasesService.publish(id, day));
export const useDeleteRelease = (id: string) => useChange(() => releasesService.remove(id));
