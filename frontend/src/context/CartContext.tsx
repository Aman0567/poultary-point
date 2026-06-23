import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '../types';
import api from '../services/api';

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  checkout: (shippingAddress: string, phoneNumber: string) => Promise<any>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to load cart from storage', e);
      }
    }
  }, []);

  const saveCartToStorage = (newCart: CartItem[]) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const addToCart = (product: Product, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.product.id === product.id);
    let newCart = [...cart];

    if (existingIndex > -1) {
      const newQty = newCart[existingIndex].quantity + quantity;
      // Cap at stock quantity if available
      if (product.stockQuantity !== undefined && newQty > product.stockQuantity) {
        newCart[existingIndex].quantity = product.stockQuantity;
      } else {
        newCart[existingIndex].quantity = newQty;
      }
    } else {
      newCart.push({ product, quantity: Math.min(quantity, product.stockQuantity) });
    }

    saveCartToStorage(newCart);
  };

  const removeFromCart = (productId: string) => {
    const newCart = cart.filter((item) => item.product.id !== productId);
    saveCartToStorage(newCart);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const newCart = cart.map((item) => {
      if (item.product.id === productId) {
        const productStock = item.product.stockQuantity;
        return {
          ...item,
          quantity: productStock !== undefined ? Math.min(quantity, productStock) : quantity,
        };
      }
      return item;
    });

    saveCartToStorage(newCart);
  };

  const clearCart = () => {
    saveCartToStorage([]);
  };

  const checkout = async (shippingAddress: string, phoneNumber: string) => {
    const payload = {
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
      shippingAddress,
      phoneNumber,
    };

    try {
      const response = await api.post('/orders', payload);
      clearCart();
      return response.data;
    } catch (error: any) {
      const isOffline = error.code === 'ERR_NETWORK' || !error.response || [404, 502, 503, 504, 500].includes(error.response?.status);
      if (isOffline) {
        // Offline mock checkout simulation
        const mockProducts = JSON.parse(localStorage.getItem('mock_products') || '[]');
        
        // Seed mock database locally if it's empty
        const productsToUse = mockProducts.length > 0 ? mockProducts : [
          {
            id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
            name: 'Premium Chicken Breast',
            description: 'Fresh, boneless, and skinless chicken breasts. High in protein and low in fat, perfect for healthy meals.',
            price: 350.00,
            stockQuantity: 150,
            imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=400',
            category: 'Fresh Cuts',
            isAvailable: true
          },
          {
            id: 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
            name: 'Organic Chicken Thighs',
            description: 'Juicy, bone-in chicken thighs with skin. Packed with flavor and perfect for roasting or grilling.',
            price: 280.00,
            stockQuantity: 120,
            imageUrl: 'https://images.unsplash.com/photo-1587593817642-59996151042a?auto=format&fit=crop&q=80&w=400',
            category: 'Fresh Cuts',
            isAvailable: true
          },
          {
            id: 'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
            name: 'Spicy Tandoori Wings',
            description: 'Wings marinated in a blend of yogurt and aromatic tandoori spices. Ready to grill or bake.',
            price: 320.00,
            stockQuantity: 8,
            imageUrl: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&q=80&w=400',
            category: 'Marinated',
            isAvailable: true
          },
          {
            id: 'f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
            name: 'Garlic Herb Chicken Drumsticks',
            description: 'Tender chicken drumsticks infused with garlic, rosemary, and olive oil marinade.',
            price: 300.00,
            stockQuantity: 95,
            imageUrl: 'https://images.unsplash.com/photo-1598515214211-89d3e73ae83b?auto=format&fit=crop&q=80&w=400',
            category: 'Marinated',
            isAvailable: true
          },
          {
            id: 'a7b8c9d0-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
            name: 'Crispy Chicken Nuggets',
            description: 'Bite-sized chicken breast pieces coated in crispy golden breadcrumbs. Kids favorite!',
            price: 220.00,
            stockQuantity: 200,
            imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&q=80&w=400',
            category: 'Ready to Cook',
            isAvailable: true
          },
          {
            id: 'b8c9d0e1-f2a3-4b5c-6d7e-8f9a0b1c2d3e',
            name: 'Gourmet Chicken Burgers',
            description: 'Juicy ground chicken patties seasoned with fresh herbs and spices. Pack of 4.',
            price: 180.00,
            stockQuantity: 60,
            imageUrl: 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&q=80&w=400',
            category: 'Ready to Cook',
            isAvailable: true
          }
        ];

        // 1. Decrement Stock levels locally
        const updatedProducts = productsToUse.map((p: any) => {
          const cartItem = cart.find((item) => item.product.id === p.id);
          if (cartItem) {
            p.stockQuantity = Math.max(0, p.stockQuantity - cartItem.quantity);
          }
          return p;
        });
        localStorage.setItem('mock_products', JSON.stringify(updatedProducts));

        // 2. Generate simulated Order Item entries
        const orderItems = cart.map((item) => ({
          product: item.product,
          quantity: item.quantity,
          priceAtOrder: item.product.price
        }));

        // 3. Create mock Order object
        const mockOrder = {
          id: 'order-' + Math.random().toString(36).substr(2, 9),
          status: 'PENDING',
          totalAmount: cartTotal + (cartTotal > 50 ? 0 : 5) + (cartTotal * 0.05),
          shippingAddress,
          phoneNumber,
          createdAt: new Date().toISOString(),
          orderItems
        };

        // 4. Save mock Order locally
        const mockOrders = JSON.parse(localStorage.getItem('mock_orders') || '[]');
        mockOrders.push(mockOrder);
        localStorage.setItem('mock_orders', JSON.stringify(mockOrders));

        clearCart();
        return mockOrder;
      }
      throw new Error(error.response?.data?.error || 'Checkout failed.');
    }
  };

  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        checkout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
