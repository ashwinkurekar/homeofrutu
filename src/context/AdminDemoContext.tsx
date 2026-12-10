import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { initialProducts } from '@/src/data/products';
import {
  deleteAdminProductInSupabase,
  fetchStorefrontProducts,
  upsertAdminProductInSupabase,
} from '@/src/services/storefrontService';
import { Product } from '@/src/types/store';

const PRODUCTS_DEMO_STORAGE_KEY = 'houseofrutu_catalog_cache_v1';

interface CatalogContextValue {
  products: Product[];
  catalogSource: 'supabase' | 'local';
  loadingCatalog: boolean;
  addProduct: (product: Product) => Promise<{ error?: string }>;
  updateProduct: (product: Product) => Promise<{ error?: string }>;
  deleteProduct: (productId: string) => Promise<{ error?: string }>;
  resetDemoCatalog: () => void;
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

function loadLocalProducts(): Product[] {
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
  const [products, setProducts] = useState<Product[]>(() => loadLocalProducts());
  const [catalogSource, setCatalogSource] = useState<'supabase' | 'local'>('local');
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const { products: dbProducts, tablesReady } = await fetchStorefrontProducts();
      if (tablesReady && dbProducts.length > 0) {
        setProducts(dbProducts);
        setCatalogSource('supabase');
      } else {
        setCatalogSource('local');
      }
    } catch {
      setCatalogSource('local');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    if (catalogSource !== 'local') return;
    try {
      window.localStorage.setItem(
        PRODUCTS_DEMO_STORAGE_KEY,
        JSON.stringify(products)
      );
    } catch {
      // Ignore storage errors
    }
  }, [products, catalogSource]);

  const addProduct = async (product: Product): Promise<{ error?: string }> => {
    if (catalogSource === 'supabase') {
      const { product: saved, error, missingTables } =
        await upsertAdminProductInSupabase(product, true);
      if (error && !missingTables) {
        return { error };
      }
      if (saved) {
        setProducts((prev) => [saved, ...prev]);
        return {};
      }
    }
    setProducts((prev) => [product, ...prev]);
    return {};
  };

  const updateProduct = async (updated: Product): Promise<{ error?: string }> => {
    if (catalogSource === 'supabase') {
      const { product: saved, error, missingTables } =
        await upsertAdminProductInSupabase(updated, false);
      if (error && !missingTables) {
        return { error };
      }
      if (saved) {
        setProducts((prev) =>
          prev.map((item) => (item.id === saved.id ? saved : item))
        );
        return {};
      }
    }
    setProducts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    return {};
  };

  const deleteProduct = async (
    productId: string
  ): Promise<{ error?: string }> => {
    if (catalogSource === 'supabase') {
      const { error, missingTables } =
        await deleteAdminProductInSupabase(productId);
      if (error && !missingTables) {
        return { error };
      }
    }
    setProducts((prev) => prev.filter((item) => item.id !== productId));
    return {};
  };

  const resetDemoCatalog = () => {
    setProducts(initialProducts);
    setCatalogSource('local');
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
        catalogSource,
        loadingCatalog,
        addProduct,
        updateProduct,
        deleteProduct,
        resetDemoCatalog,
        refreshCatalog,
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
