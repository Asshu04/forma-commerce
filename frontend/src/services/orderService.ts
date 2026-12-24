
import { api } from "@/services/api";

import type {
  Order,
  CreateOrderRequest,
} from "@/types/order";

export const orderService = {
  async getOrders(): Promise<Order[]> {
    const response = await api.get<Order[]>("/orders");
    return response.data;
  },

  async createOrder(
    payload: CreateOrderRequest
  ): Promise<Order> {
    const response = await api.post<Order>(
      "/orders",
      payload
    );

    return response.data;
  },
};
