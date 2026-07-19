import { apiClient } from '../lib/api-client';

export interface LedgerEntry {
  id: string;
  productId: string;
  change: number;
  reason: string;
  note: string | null;
  createdAt: string;
}

export const inventoryApi = {
  async adjustStock(productId: string, change: number, note?: string) {
    const { data } = await apiClient.post('/inventory/adjust', { productId, change, note });
    return data.data;
  },

  async ledgerForProduct(productId: string): Promise<LedgerEntry[]> {
    const { data } = await apiClient.get(`/inventory/${productId}/ledger`);
    return data.data;
  },
};
