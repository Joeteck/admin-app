import { apiClient } from '../lib/api-client';
import { Paginated, Product } from '../types/models';

export interface ProductInput {
  categoryId: string;
  name: string;
  description?: string;
  imageUrl?: string;
  unit: string;
  price: number;
  stock: number;
  lowStockAt: number;
}

export const productsApi = {
  async list(params?: { categoryId?: string; search?: string; page?: number }): Promise<Paginated<Product>> {
    const { data } = await apiClient.get('/products', { params: { ...params, pageSize: 50 } });
    return data.data;
  },

  async lowStock(): Promise<Product[]> {
    const { data } = await apiClient.get('/products/low-stock');
    return data.data;
  },

  async getOne(id: string): Promise<Product> {
    const { data } = await apiClient.get(`/products/${id}`);
    return data.data;
  },

  async create(input: ProductInput): Promise<Product> {
    const { data } = await apiClient.post('/products', input);
    return data.data;
  },

  async update(id: string, input: Partial<ProductInput> & { isActive?: boolean }): Promise<Product> {
    const { data } = await apiClient.patch(`/products/${id}`, input);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/products/${id}`);
  },
};
