import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { initialProducts } from '@/src/data/products';
import { ensureSupabaseClient } from '@/src/lib/supabaseClient';
import {
  deleteAdminProductInSupabase,
  fetchAdminProducts,
  fetchStorefrontCategories,
  fetchStorefrontProducts,
  upsertAdminProductInSupabase,
} from '@/src/services/storefrontService';
import { AdminCategoryRecord, Product } from '@/src/types/store';

const PRODUCTS_DEMO_STORAGE_KEY = 'houseofrutu_catalog_cache_v1';

interface CatalogContextValue {
  products: Product[];
  adminProducts: Product[];
  categories: AdminCategoryRecord[];
  catalogSource: 'supabase' | 'local';
  supabaseConnected: boolean;
  tablesReady: boolean;
  categoriesTablesReady: boolean;
  catalogError: string | null;
  categoriesError: string | null;
  loadingCatalog: boolean;
  addProduct: (product: Product) => Promise<{ error?: string }>;
  updateProduct: (product: Product) => Promise<{ error?: string }>;
  deleteProduct: (productId: string) => Promise<{ error?: string }>;
  resetDemoCatalog: () => void;
  refreshCatalog: () => Promise<void>;
  refreshAdminCatalog: () => Promise<void>;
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
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<AdminCategoryRecord[]>([]);
  const [catalogSource, setCatalogSource] = useState<'supabase' | 'local'>('local');
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [tablesReady, setTablesReady] = useState(false);
  const [categoriesTablesReady, setCategoriesTablesReady] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const hasResolvedInitialRef = useRef(false);

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const client = await ensureSupabaseClient();
      const connected = Boolean(client);
      setSupabaseConnected(connected);

      if (!connected) {
        setTablesReady(false);
        setCategoriesTablesReady(false);
        setCatalogError(null);
        setCategoriesError(null);
        setCatalogSource('local');
        return;
      }

      const [prodRes, catRes] = await Promise.all([
        fetchStorefrontProducts(),
        fetchStorefrontCategories(),
      ]);

      setCategoriesTablesReady(catRes.tablesReady);
      if (catRes.tablesReady) {
        setCategories(catRes.categories);
        setCategoriesError(null);
      } else {
        setCategoriesError(catRes.error ?? 'Failed to fetch categories from Supabase.');
      }

      setTablesReady(prodRes.tablesReady);
      if (prodRes.tablesReady) {
        setProducts(prodRes.products);
        setCatalogSource('supabase');
        setCatalogError(null);
      } else {
        setCatalogSource('local');
        setCatalogError(prodRes.error ?? 'Failed to fetch products from Supabase.');
      }
    } catch (err) {
      setCatalogSource('local');
      setTablesReady(false);
      setCatalogError(
        err instanceof Error ? err.message : 'Unable to connect to Supabase catalog.'
      );
    } finally {
      hasResolvedInitialRef.current = true;
      setLoadingCatalog(false);
    }
  }, []);

  const refreshAdminCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const client = await ensureSupabaseClient();
      const connected = Boolean(client);
      setSupabaseConnected(connected);

      if (!connected) {
        setTablesReady(false);
        setCategoriesTablesReady(false);
        setCatalogError(null);
        setCategoriesError(null);
        setCatalogSource('local');
        return;
      }

      const [adminProdRes, catRes] = await Promise.all([
        fetchAdminProducts(),
        fetchStorefrontCategories(),
      ]);

      setCategoriesTablesReady(catRes.tablesReady);
      if (catRes.tablesReady) {
        setCategories(catRes.categories);
        setCategoriesError(null);
      } else {
        setCategoriesError(catRes.error ?? 'Failed to fetch categories from Supabase.');
      }

      setTablesReady(adminProdRes.tablesReady);
      if (adminProdRes.tablesReady) {
        setAdminProducts(adminProdRes.products);
        setProducts(adminProdRes.products.filter((p) => p.isActive !== false));
        setCatalogSource('supabase');
        setCatalogError(null);
      } else {
        setCatalogSource('local');
        setCatalogError(
          adminProdRes.error ?? 'Failed to fetch products from Supabase.'
        );
      }
    } catch (err) {
      setCatalogSource('local');
      setTablesReady(false);
      setCatalogError(
        err instanceof Error ? err.message : 'Unable to connect to Supabase catalog.'
      );
    } finally {
      hasResolvedInitialRef.current = true;
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    // Only persist local preview edits when Supabase is NOT connected and initial check finished
    if (
      !hasResolvedInitialRef.current ||
      supabaseConnected ||
      tablesReady ||
      catalogSource !== 'local'
    ) {
      return;
    }
    try {
      window.localStorage.setItem(
        PRODUCTS_DEMO_STORAGE_KEY,
        JSON.stringify(products)
      );
    } catch {
      // Ignore storage errors
    }
  }, [products, catalogSource, supabaseConnected, tablesReady]);

  const addProduct = async (product: Product): Promise<{ error?: string }> => {
    const client = await ensureSupabaseClient();
    if (client || tablesReady) {
      setSupabaseConnected(true);
      const { product: saved, error } = await upsertAdminProductInSupabase(
        product,
        true
      );
      if (error) {
        return { error };
      }
      if (!saved) {
        return { error: 'Product was not returned by Supabase after insert.' };
      }

      setTablesReady(true);
      setCatalogSource('supabase');
      setCatalogError(null);
      setAdminProducts((prev) => [
        saved,
        ...prev.filter((item) => item.id !== saved.id),
      ]);
      setProducts((prev) => {
        const base = tablesReady ? prev : [];
        return saved.isActive !== false
          ? [saved, ...base.filter((item) => item.id !== saved.id)]
          : base.filter((item) => item.id !== saved.id);
      });
      return {};
    }

    setProducts((prev) => [product, ...prev]);
    return {};
  };

  const updateProduct = async (updated: Product): Promise<{ error?: string }> => {
    const client = await ensureSupabaseClient();
    if (client || tablesReady) {
      setSupabaseConnected(true);
      const { product: saved, error } = await upsertAdminProductInSupabase(
        updated,
        false
      );
      if (error) {
        return { error };
      }
      if (!saved) {
        return { error: 'Product was not returned by Supabase after update.' };
      }

      setTablesReady(true);
      setCatalogSource('supabase');
      setCatalogError(null);
      setAdminProducts((prev) => {
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...prev];
      });
      setProducts((prev) => {
        const filtered = prev.filter((item) => item.id !== saved.id);
        if (saved.isActive === false) return filtered;
        const exists = prev.some((item) => item.id === saved.id);
        return exists
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...filtered];
      });
      return {};
    }

    setProducts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    return {};
  };

  const deleteProduct = async (
    productId: string
  ): Promise<{ error?: string }> => {
    const client = await ensureSupabaseClient();
    if (client || tablesReady) {
      setSupabaseConnected(true);
      const { error } = await deleteAdminProductInSupabase(productId);
      if (error) {
        return { error };
      }
      setAdminProducts((prev) => prev.filter((item) => item.id !== productId));
      setProducts((prev) => prev.filter((item) => item.id !== productId));
      return {};
    }

    setProducts((prev) => prev.filter((item) => item.id !== productId));
    return {};
  };

  const resetDemoCatalog = () => {
    if (supabaseConnected || tablesReady) return;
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
        adminProducts,
        categories,
        catalogSource,
        supabaseConnected,
        tablesReady,
        categoriesTablesReady,
        catalogError,
        categoriesError,
        loadingCatalog,
        addProduct,
        updateProduct,
        deleteProduct,
        resetDemoCatalog,
        refreshCatalog,
        refreshAdminCatalog,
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
