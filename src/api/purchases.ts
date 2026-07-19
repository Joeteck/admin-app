import { apiClient } from '../lib/api-client';
import { Purchase } from '../types/models';

export interface PurchaseInput {
  supplierId: string;
  productId: string;
  quantity: number;
  cost: number;
}

export const purchasesApi = {
  async list(): Promise<Purchase[]> {
    const { data } = await apiClient.get('/purchases');
    return data.data;
  },

  async create(input: PurchaseInput): Promise<Purchase> {
    const { data } = await apiClient.post('/purchases', input);
    return data.data;
  },
};
