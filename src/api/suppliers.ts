import { apiClient } from '../lib/api-client';
import { Supplier } from '../types/models';

export const suppliersApi = {
  async list(): Promise<Supplier[]> {
    const { data } = await apiClient.get('/suppliers');
    return data.data;
  },

  async create(input: { name: string; phone?: string }): Promise<Supplier> {
    const { data } = await apiClient.post('/suppliers', input);
    return data.data;
  },
};
