import React, { createContext, useContext, useEffect, useState } from 'react';
import { initialProducts } from '@/src/data/products';
import { Product } from '@/src/types/store';

const PRODUCTS_DEMO_STORAGE_KEY = 'threadandform_demo_products_v1';

interface CatalogContextValue {
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  resetDemoCatalog: () => void;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

function loadDemoProducts(): Product[] {
  try {
    const raw = window.localStorage.getItem(PRODUCTS_DEMO_STORAGE_KEY);
    if (!raw) return initialProducts;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialProducts;
  } catch {
    return initialProducts;
  }
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => loadDemoProducts());

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PRODUCTS_DEMO_STORAGE_KEY,
        JSON.stringify(products)
      );
    } catch {
      // Ignore storage errors
    }
  }, [products]);

  const addProduct = (product: Product) => {
    setProducts((prev) => [product, ...prev]);
  };

  const updateProduct = (updated: Product) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== productId));
  };

  const resetDemoCatalog = () => {
    setProducts(initialProducts);
    try {
      window.localStorage.removeItem(PRODUCTS_DEMO_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <CatalogContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        resetDemoCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return ctx;
}
