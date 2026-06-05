/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'ROLE_HANOUT' | 'ROLE_DISTRIBUTOR' | 'ROLE_ADMIN';

export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: Role;
}

export interface Store {
  id: number;
  ownerId: number;
  name: string;
  type: 'HANOUT' | 'DISTRIBUTOR';
  city: string;
  neighborhood: string;
  address: string;
  latitude: number;
  longitude: number;
  iceNumber?: string;
  isVerifiedByAdmin: boolean;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
}

export interface Product {
  id: number;
  categoryId: number;
  name: string;
  brand: string;
  sku: string;
  unit: string;
  imageUrl?: string;
  description?: string;
}

export interface Stock {
  id: number;
  distributorStoreId: number;
  productId: number;
  quantity: number;
  wholesalePrice: number; // in MAD (Moroccan Dirham)
  minAlertQuantity: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  priceAtOrder: number; // in MAD
  // Joined for ease of display
  productName?: string;
  productBrand?: string;
  productUnit?: string;
}

export type OrderStatus = 'PENDING' | 'APPROVED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DISPUTED';
export type PaymentStatus = 'UNPAID' | 'PAID_ON_DELIVERY' | 'CREDIT_30_DAYS' | 'PAID_ONLINE';

export interface Order {
  id: number;
  hanoutStoreId: number;
  distributorStoreId: number;
  totalAmount: number; // in MAD
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryNotes?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  // Joins
  hanoutName?: string;
  distributorName?: string;
  items: OrderItem[];
}

export interface Dispute {
  id: number;
  orderId: number;
  reason: string;
  status: 'OPEN' | 'RESOLVED';
  createdAt: string;
  description: string;
}
