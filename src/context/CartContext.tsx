import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/lib/supabaseClient';
import { CartItem, Product, ProductColorOption } from '@/src/types/store';

const CART_STORAGE_KEY = 'houseofrutu_cart_v1';
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    const raw =
      window.localStorage.getItem(CART_STORAGE_KEY) ||
      window.localStorage.getItem('threadandform_cart_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeCartItemId(
  productId: string,
  size: string,
  colorName: string
): string {
  return `${productId}__${size}__${colorName.toLowerCase().replace(/\s+/g, '-')}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { products } = useCatalog();
  const [items, setItems] = useState<CartItem[]>(() => readCartFromStorage());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Sync from Supabase cart_items when signed in and tables exist
  useEffect(() => {
    if (!user || !supabase) return;
    let cancelled = false;

    supabase
      .from('cart_items')
      .select(
        'product_id, selected_size, selected_color_name, selected_color_hex, quantity'
      )
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (cancelled || error || !Array.isArray(data) || data.length === 0) {
          return;
        }
        const productById = new Map(products.map((p) => [p.id, p]));
        const remoteItems: CartItem[] = [];

        for (const row of data) {
          const prod = productById.get(String(row.product_id));
          if (!prod) continue;
          const colorName = String(
            row.selected_color_name || prod.colors[0]?.name || 'Neutral'
          );
          const colorHex = String(
            row.selected_color_hex || prod.colors[0]?.hex || '#EAE3D2'
          );
          const size = String(row.selected_size || prod.sizes[0] || 'M');
          remoteItems.push({
            cartItemId: makeCartItemId(prod.id, size, colorName),
            productId: prod.id,
            sku: prod.sku,
            slug: prod.slug,
            name: prod.name,
            categoryLabel: prod.categoryLabel,
            price: prod.price,
            originalPrice: prod.originalPrice,
            selectedSize: size,
            selectedColor: { name: colorName, hex: colorHex },
            quantity: Math.max(1, Number(row.quantity) || 1),
            primaryImage: prod.primaryImage,
            silhouette: prod.silhouette,
            patternType: prod.patternType,
            accentHex: prod.accentHex,
          });
        }

        if (remoteItems.length > 0) {
          setItems((prev) => {
            const merged = new Map(remoteItems.map((i) => [i.cartItemId, i]));
            for (const localItem of prev) {
              if (!merged.has(localItem.cartItemId)) {
                merged.set(localItem.cartItemId, localItem);
              }
            }
            return Array.from(merged.values());
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }, [items]);

  const syncUpsertItemToSupabase = (item: CartItem) => {
    if (!user || !supabase || !UUID_REGEX.test(item.productId)) return;
    void supabase.from('cart_items').upsert(
      {
        user_id: user.id,
        product_id: item.productId,
        selected_size: item.selectedSize,
        selected_color_name: item.selectedColor.name,
        selected_color_hex: item.selectedColor.hex,
        quantity: item.quantity,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,product_id,selected_size,selected_color_name' }
    );
  };

  const syncDeleteItemFromSupabase = (item: CartItem) => {
    if (!user || !supabase || !UUID_REGEX.test(item.productId)) return;
    void supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', item.productId)
      .eq('selected_size', item.selectedSize)
      .eq('selected_color_name', item.selectedColor.name);
  };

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
        const updated = { ...existing, quantity: existing.quantity + safeQty };
        syncUpsertItemToSupabase(updated);
        return prev.map((item) => (item.cartItemId === id ? updated : item));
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
      syncUpsertItemToSupabase(nextItem);
      return [...prev, nextItem];
    });

    setIsDrawerOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.cartItemId === cartItemId);
      if (target) syncDeleteItemFromSupabase(target);
      return prev.filter((item) => item.cartItemId !== cartItemId);
    });
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.cartItemId !== cartItemId) return item;
        const updated = { ...item, quantity };
        syncUpsertItemToSupabase(updated);
        return updated;
      })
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

      const updatedId = makeCartItemId(
        target.productId,
        newSize,
        newColor.name
      );
      if (updatedId === cartItemId) return prev;

      syncDeleteItemFromSupabase(target);

      const duplicate = prev.find((item) => item.cartItemId === updatedId);
      if (duplicate) {
        const merged = {
          ...duplicate,
          quantity: duplicate.quantity + target.quantity,
        };
        syncUpsertItemToSupabase(merged);
        return prev
          .filter((item) => item.cartItemId !== cartItemId)
          .map((item) => (item.cartItemId === updatedId ? merged : item));
      }

      const nextVariant: CartItem = {
        ...target,
        cartItemId: updatedId,
        selectedSize: newSize,
        selectedColor: newColor,
      };
      syncUpsertItemToSupabase(nextVariant);

      return prev.map((item) =>
        item.cartItemId === cartItemId ? nextVariant : item
      );
    });
  };

  const clearCart = () => {
    setItems([]);
    if (user && supabase) {
      void supabase.from('cart_items').delete().eq('user_id', user.id);
    }
  };

  const metrics = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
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
