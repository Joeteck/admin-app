import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { purchasesApi, PurchaseInput } from '../api/purchases';

export function usePurchases() {
  return useQuery({ queryKey: ['purchases'], queryFn: () => purchasesApi.list() });
}

export function useCreatePurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PurchaseInput) => purchasesApi.create(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}
