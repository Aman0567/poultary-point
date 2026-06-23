export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  imageUrl: string;
  category: string;
  isAvailable: boolean;
}

export interface OrderItem {
  id?: string;
  product: Product;
  quantity: number;
  priceAtOrder: number;
}

export interface Order {
  id: string;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
  totalAmount: number;
  shippingAddress: string;
  phoneNumber: string;
  orderItems: OrderItem[];
  createdAt: string;
}
