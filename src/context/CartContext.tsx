import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { siteConfig } from '@/src/config/siteConfig';
import { CartItem, Product, ProductColorOption } from '@/src/types/store';

const CART_STORAGE_KEY = 'threadandform_cart_v1';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  estimatedShipping: number;
  estimatedTotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (
    product: Product,
    selectedSize: string,
    selectedColor: ProductColorOption,
    quantity?: number
  ) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  updateVariant: (
    cartItemId: string,
    newSize: string,
    newColor: ProductColorOption
  ) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readCartFromStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeCartItemId(productId: string, size: string, colorName: string): string {
  return `${productId}__${size}__${colorName.toLowerCase().replace(/\s+/g, '-')}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readCartFromStorage());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [items]);

  const addToCart = (
    product: Product,
    selectedSize: string,
    selectedColor: ProductColorOption,
    quantity = 1
  ) => {
    const safeQty = Math.max(1, quantity);
    const id = makeCartItemId(product.id, selectedSize, selectedColor.name);

    setItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === id);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === id
            ? { ...item, quantity: item.quantity + safeQty }
            : item
        );
      }

      const nextItem: CartItem = {
        cartItemId: id,
        productId: product.id,
        sku: product.sku,
        slug: product.slug,
        name: product.name,
        categoryLabel: product.categoryLabel,
        price: product.price,
        originalPrice: product.originalPrice,
        selectedSize,
        selectedColor,
        quantity: safeQty,
        primaryImage: product.primaryImage,
        silhouette: product.silhouette,
        patternType: product.patternType,
        accentHex: product.accentHex,
      };
      return [...prev, nextItem];
    });

    setIsDrawerOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId ? { ...item, quantity } : item
      )
    );
  };

  const updateVariant = (
    cartItemId: string,
    newSize: string,
    newColor: ProductColorOption
  ) => {
    setItems((prev) => {
      const target = prev.find((item) => item.cartItemId === cartItemId);
      if (!target) return prev;

      const updatedId = makeCartItemId(target.productId, newSize, newColor.name);
      if (updatedId === cartItemId) return prev;

      const duplicate = prev.find((item) => item.cartItemId === updatedId);
      if (duplicate) {
        return prev
          .filter((item) => item.cartItemId !== cartItemId)
          .map((item) =>
            item.cartItemId === updatedId
              ? { ...item, quantity: item.quantity + target.quantity }
              : item
          );
      }

      return prev.map((item) =>
        item.cartItemId === cartItemId
          ? {
              ...item,
              cartItemId: updatedId,
              selectedSize: newSize,
              selectedColor: newColor,
            }
          : item
      );
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  const metrics = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const estimatedShipping =
      subtotal === 0
        ? 0
        : subtotal >= siteConfig.shipping.freeShippingThreshold
          ? 0
          : siteConfig.shipping.standardShippingFee;
    const estimatedTotal = subtotal + estimatedShipping;

    return { itemCount, subtotal, estimatedShipping, estimatedTotal };
  }, [items]);

  const value: CartContextValue = {
    items,
    ...metrics,
    isDrawerOpen,
    openDrawer: () => setIsDrawerOpen(true),
    closeDrawer: () => setIsDrawerOpen(false),
    addToCart,
    removeFromCart,
    updateQuantity,
    updateVariant,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
