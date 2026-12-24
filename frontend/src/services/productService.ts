
import { api } from "@/services/api";

import type {
  Product,
  ProductResponse,
  ProductFilters,
} from "@/types/product";

export const productService = {
  async getProducts(
    filters: ProductFilters = {}
  ): Promise<ProductResponse> {
    const response = await api.get<ProductResponse>(
      "/products",
      {
        params: {
          q: filters.q ?? "",
          category: filters.category ?? "",
          sort: filters.sort ?? "new",
          page: filters.page ?? 1,
        },
      }
    );

    return response.data;
  },

  async getProduct(id: number): Promise<Product> {
    const response = await api.get<Product>(
      `/products/${id}`
    );

    return response.data;
  },
};
