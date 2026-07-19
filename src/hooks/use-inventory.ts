import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory';

export function useProductLedger(productId: string) {
  return useQuery({
    queryKey: ['inventory', 'ledger', productId],
    queryFn: () => inventoryApi.ledgerForProduct(productId),
    enabled: !!productId,
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, change, note }: { productId: string; change: number; note?: string }) =>
      inventoryApi.adjustStock(productId, change, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
    },
  });
}
