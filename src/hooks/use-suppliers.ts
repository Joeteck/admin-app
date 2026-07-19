import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { suppliersApi } from '../api/suppliers';

export function useSuppliers() {
  return useQuery({ queryKey: ['suppliers'], queryFn: () => suppliersApi.list() });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; phone?: string }) => suppliersApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  });
}
