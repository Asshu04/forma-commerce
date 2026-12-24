
import { useQuery } from "@tanstack/react-query";
import { productService } from "@/services/productService";
import type { ProductFilters } from "@/types/product";

export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: ["products", filters],

    queryFn: () =>
      productService.getProducts(filters),

    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ["product", id],

    queryFn: () =>
      productService.getProduct(id),

    enabled: Number.isInteger(id) && id > 0,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
