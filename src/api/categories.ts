import { apiClient } from '../lib/api-client';
import { Category } from '../types/models';

export const categoriesApi = {
  async list(): Promise<Category[]> {
    const { data } = await apiClient.get('/categories');
    return data.data;
  },
};
