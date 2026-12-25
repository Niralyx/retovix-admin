import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { shopsService, type PlanRequest, type SalesQuery, type Shop, type ShopsQuery } from '../services/shops.service';

export const useShops = (query: ShopsQuery) => useQuery({ queryKey: ['shops', 'list', query], queryFn: ({ signal }) => shopsService.list(query, signal), placeholderData: keepPreviousData });

export const useShop = (id: string) => useQuery({ queryKey: ['shops', 'one', id], queryFn: ({ signal }) => shopsService.get(id, signal) });

export const useShopSales = (id: string, query: SalesQuery) => useQuery({ queryKey: ['shops', 'sales', id, query], queryFn: ({ signal }) => shopsService.sales(id, query, signal), staleTime: 0, placeholderData: keepPreviousData });

export const usePlans = () => useQuery({ queryKey: ['plans'], queryFn: ({ signal }) => shopsService.plans(signal), staleTime: Infinity });

/** Each answer is the shop as it is now. */
function useShopChange<Request>(id: string, change: (request: Request) => Promise<Shop>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (shop) => {
      client.setQueryData(['shops', 'one', id], shop);
      void client.invalidateQueries({ queryKey: ['shops', 'list'] });
      void client.invalidateQueries({ queryKey: ['activity'] });
    },
  });
}
export const useSuspendShop = (id: string) => useShopChange(id, (reason: string) => shopsService.suspend(id, reason));
export const useReopenShop = (id: string) => useShopChange(id, (reason: string) => shopsService.reopen(id, reason));
export const useChangePlan = (id: string) => useShopChange(id, (request: PlanRequest) => shopsService.changePlan(id, request));
