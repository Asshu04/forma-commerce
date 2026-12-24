
export interface ShippingAddress {
  name: string;
  street: string;
  city: string;
  state: string;
  pin: string;
  phone: string;
}

export interface OrderItemRequest {
  product_id: number;
  quantity: number;
}

export interface CreateOrderRequest {
  address: ShippingAddress;
  key: string;
  items: OrderItemRequest[];
}

export interface Order {
  id: number;
  status: string;
  total: number;
}
