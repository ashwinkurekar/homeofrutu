import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/lib/supabaseClient';

const WISHLIST_STORAGE_KEY = 'houseofrutu_wishlist_v1';
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface WishlistContextValue {
  wishlistIds: string[];
  wishlistCount: number;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(
  undefined
);

function readWishlistFromStorage(): string[] {
  try {
    const raw =
      window.localStorage.getItem(WISHLIST_STORAGE_KEY) ||
      window.localStorage.getItem('threadandform_wishlist_v1');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readWishlistFromStorage()
  );

  useEffect(() => {
    if (!user || !supabase) return;
    let cancelled = false;

    supabase
      .from('wishlist_items')
      .select('product_id')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (cancelled || error || !Array.isArray(data) || data.length === 0) {
          return;
        }
        const remoteIds = data.map((r) => String(r.product_id));
        setWishlistIds((prev) => Array.from(new Set([...remoteIds, ...prev])));
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(wishlistIds)
      );
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  const addToWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev : [...prev, productId]
    );
    if (user && supabase && UUID_REGEX.test(productId)) {
      void supabase
        .from('wishlist_items')
        .upsert(
          { user_id: user.id, product_id: productId },
          { onConflict: 'user_id,product_id' }
        );
    }
  };

  const removeFromWishlist = (productId: string) => {
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
    if (user && supabase && UUID_REGEX.test(productId)) {
      void supabase
        .from('wishlist_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId);
    }
  };

  const toggleWishlist = (productId: string) => {
    if (wishlistIds.includes(productId)) {
      removeFromWishlist(productId);
    } else {
      addToWishlist(productId);
    }
  };

  const clearWishlist = () => {
    setWishlistIds([]);
    if (user && supabase) {
      void supabase.from('wishlist_items').delete().eq('user_id', user.id);
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistCount: wishlistIds.length,
        isWishlisted,
        toggleWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
