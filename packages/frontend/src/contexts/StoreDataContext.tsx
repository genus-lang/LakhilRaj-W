'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

// Shared axios instance with auth token injection
const api = axios.create({ baseURL: API_URL, withCredentials: true });
api.interceptors.request.use(config => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        localStorage.setItem('accessToken', data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        localStorage.removeItem('accessToken');
      }
    }
    return Promise.reject(error);
  }
);

// Export so other components can reuse
export { api as storeApi };

//  Types

export interface Product {
  id: string;
  name: string;
  price: number;
  mrp?: number;
  image: string;
  images?: string[];
  category: string;
  rating?: number;
  reviews?: number;
  description?: string;
  stock?: number;
  badge?: string;
  variants?: Record<string, string[]>;
}

export interface OrderItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  createdAt: string;
  trackingNumber?: string;
}

interface StoreDataContextType {
  products: Product[];
  orders: Order[];
  loading: boolean;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (
    orderId: string,
    status: Order['status'],
    trackingNumber?: string
  ) => Promise<void>;
  refreshProducts: () => Promise<void>;
  refreshOrders: () => Promise<void>;
}

//  Helper: map API product  frontend Product

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapProduct(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    mrp: p.mrp ?? undefined,
    image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : (p.image ?? ''),
    images: Array.isArray(p.images) ? p.images : [],
    category: p.category ?? '',
    rating: p.avgRating ?? p.rating ?? 0,
    reviews: p.reviewCount ?? p.reviews ?? 0,
    description: p.description ?? '',
    stock: p.stock ?? 0,
    badge: p.badge ?? undefined,
    variants: p.variants ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapOrder(o: any): Order {
  const addr = o.shippingAddress ?? {};
  return {
    id: o.id,
    orderNumber: o.orderNumber ?? o.id,
    customerId: o.userId ?? '',
    customerName: o.customerName ?? '',
    customerEmail: o.customerEmail ?? '',
    items: (o.items ?? []).map((item: any) => ({
      id: item.id,
      name: item.name ?? item.product?.name ?? '',
      variant: item.variant ?? '',
      price: item.price,
      quantity: item.quantity,
      image: item.image ?? item.product?.images?.[0] ?? '',
    })),
    subtotal: o.subtotal ?? o.total ?? 0,
    shipping: o.shippingFee ?? 0,
    total: o.total ?? 0,
    status: (o.status ?? 'pending').toLowerCase() as Order['status'],
    paymentMethod: o.paymentMethod ?? 'Unknown',
    shippingAddress: {
      name: addr.name ?? '',
      phone: addr.phone ?? '',
      address: addr.address ?? addr.line1 ?? '',
      city: addr.city ?? '',
      state: addr.state ?? '',
      pincode: addr.pincode ?? addr.zip ?? '',
    },
    createdAt: o.createdAt ?? new Date().toISOString(),
    trackingNumber: o.trackingNumber ?? undefined,
  };
}

//  Context

const StoreDataContext = createContext<StoreDataContextType | undefined>(undefined);

export function StoreDataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  //  Products

  const refreshProducts = useCallback(async () => {
    try {
      const { data } = await api.get('/products', { params: { limit: 100 } });
      const list = data.products ?? data.data ?? data ?? [];
      setProducts(Array.isArray(list) ? list.map(mapProduct) : []);
    } catch (err) {
      console.error('[StoreDataContext] Failed to fetch products:', err);
    }
  }, []);

  //  Orders

  const refreshOrders = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return;
    try {
      const { data } = await api.get('/orders');
      const list = data.orders ?? data.data ?? data ?? [];
      setOrders(Array.isArray(list) ? list.map(mapOrder) : []);
    } catch (err) {
      console.error('[StoreDataContext] Failed to fetch orders:', err);
    }
  }, []);

  //  Initial load

  useEffect(() => {
    (async () => {
      setLoading(true);
      await refreshProducts();
      await refreshOrders();
      setLoading(false);
    })();
  }, [refreshProducts, refreshOrders]);

  //  CRUD helpers

  const addProduct = useCallback(async (product: Omit<Product, 'id'>) => {
    const payload = {
      name: product.name,
      description: product.description,
      price: product.price,
      mrp: product.mrp,
      category: product.category,
      stock: product.stock ?? 0,
      images: product.images?.length ? product.images : [product.image],
      badge: product.badge,
      variants: product.variants,
    };
    const { data } = await api.post('/products', payload);
    setProducts(prev => [...prev, mapProduct(data.product ?? data)]);
  }, []);

  const updateProduct = useCallback(async (id: string, updates: Partial<Product>) => {
    const payload: Record<string, unknown> = { ...updates };
    if (updates.image && !updates.images?.length) {
      payload.images = [updates.image];
    }
    const { data } = await api.put(`/products/${id}`, payload);
    const updated = mapProduct(data.product ?? data);
    setProducts(prev => prev.map(p => (p.id === id ? updated : p)));
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    await api.delete(`/products/${id}`);
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  const addOrder = useCallback(async (order: Order) => {
    try {
      const payload = {
        items: order.items.map(i => ({
          productId: i.id,
          quantity: i.quantity,
          variant: i.variant,
        })),
        shippingAddress: order.shippingAddress,
        paymentMethod: order.paymentMethod,
      };
      const { data } = await api.post('/orders', payload);
      const created = mapOrder(data.order ?? data);
      setOrders(prev => [created, ...prev]);
      // Store order number for confirmation page
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('latestOrderNumber', created.orderNumber);
      }
    } catch (err) {
      console.error('[StoreDataContext] Failed to create order via API, using local:', err);
      // Fallback: keep order locally so confirmation page doesn't break
      setOrders(prev => [order, ...prev]);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('latestOrderNumber', order.orderNumber);
      }
    }
  }, []);

  const updateOrderStatus = useCallback(
    async (orderId: string, status: Order['status'], trackingNumber?: string) => {
      const { data } = await api.patch(`/orders/${orderId}/status`, {
        status: status.toUpperCase(),
        trackingNumber,
      });
      const updated = mapOrder(data.order ?? data);
      setOrders(prev => prev.map(o => (o.id === orderId ? updated : o)));
    },
    []
  );

  return (
    <StoreDataContext.Provider
      value={{
        products,
        orders,
        loading,
        addProduct,
        updateProduct,
        deleteProduct,
        addOrder,
        updateOrderStatus,
        refreshProducts,
        refreshOrders,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData() {
  const context = useContext(StoreDataContext);
  if (context === undefined) {
    throw new Error('useStoreData must be used within a StoreDataProvider');
  }
  return context;
}
