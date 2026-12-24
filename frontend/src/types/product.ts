
export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  active: boolean;
}

export interface ProductResponse {
  items: Product[];
  total: number;
}

export interface ProductFilters {
  q?: string;
  category?: string;
  sort?: "new" | "price" | "price_desc";
  page?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type ProductCategory =
  | "Desks"
  | "Chairs"
  | "Lighting"
  | "Storage"
  | "Accessories";
