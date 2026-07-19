import { apiClient } from '../lib/api-client';
import { Order, OrderStatus, Paginated } from '../types/models';

export const ordersApi = {
  async listForAdmin(params?: { status?: OrderStatus; page?: number }): Promise<Paginated<Order>> {
    const { data } = await apiClient.get('/orders', { params: { ...params, pageSize: 30 } });
    return data.data;
  },

  async getOne(id: string): Promise<Order> {
    const { data } = await apiClient.get(`/orders/${id}`);
    return data.data;
  },

  async updateStatus(id: string, status: OrderStatus, cancelReason?: string): Promise<Order> {
    const { data } = await apiClient.patch(`/orders/${id}/status`, { status, cancelReason });
    return data.data;
  },

  async updateItems(id: string, items: { productId: string; quantity: number }[]): Promise<Order> {
    const { data } = await apiClient.patch(`/orders/${id}/items`, { items });
    return data.data;
  },
};
