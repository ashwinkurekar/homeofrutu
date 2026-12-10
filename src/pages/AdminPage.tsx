import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  FolderTree,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useAuth } from '@/src/context/AuthContext';
import {
  demoAdminCategories,
  demoAdminCustomers,
  demoAdminOrders,
} from '@/src/data/adminDemoData';
import {
  fetchAdminCustomers,
  fetchAdminOrders,
  updateAdminOrderStatus,
  uploadProductImageToStorage,
} from '@/src/services/storefrontService';
import {
  AdminCustomerRecord,
  AdminOrderRecord,
  CategorySlug,
  OrderStatus,
  Product,
  StockStatus,
} from '@/src/types/store';

type AdminTab =
  | 'overview'
  | 'products'
  | 'add-product'
  | 'edit-product'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'settings';

const CATEGORY_LABEL_MAP: Record<CategorySlug, string> = {
  kurtis: 'Kurtis',
  dresses: 'Dresses',
  'co-ord-sets': 'Co-ord Sets',
  tops: 'Tops',
  bottoms: 'Bottoms',
  accessories: 'Accessories',
};

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'pending_payment',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminPage() {
  const { user, profile, isAdmin, loading: authLoading, signOut } = useAuth();
  const {
    products,
    catalogSource,
    addProduct,
    updateProduct,
    deleteProduct,
    resetDemoCatalog,
  } = useCatalog();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Live Supabase orders & customers when tables exist
  const [orders, setOrders] = useState<AdminOrderRecord[]>(demoAdminOrders);
  const [ordersSource, setOrdersSource] = useState<'supabase' | 'demo'>('demo');
  const [customers, setCustomers] =
    useState<AdminCustomerRecord[]>(demoAdminCustomers);
  const [customersSource, setCustomersSource] = useState<'supabase' | 'demo'>(
    'demo'
  );
  const [gatewayStatus, setGatewayStatus] = useState<{
    ready: boolean;
    razorpayConfigured: boolean;
    serverSupabaseConfigured: boolean;
  } | null>(null);

  // Order editing modal/inline state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] =
    useState<OrderStatus>('confirmed');
  const [courierDraft, setCourierDraft] = useState('');
  const [trackingDraft, setTrackingDraft] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  // Form state for Add / Edit Product
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState<CategorySlug>('kurtis');
  const [formPrice, setFormPrice] = useState('1999');
  const [formOriginalPrice, setFormOriginalPrice] = useState('2499');
  const [formStockCount, setFormStockCount] = useState('20');
  const [formFabric, setFormFabric] = useState('100% Pure Cambric Cotton');
  const [formCare, setFormCare] = useState('Cold gentle hand wash separately.');
  const [formSizes, setFormSizes] = useState('XS, S, M, L, XL');
  const [formDescription, setFormDescription] = useState('');
  const [formColorName, setFormColorName] = useState('Warm Ivory');
  const [formColorHex, setFormColorHex] = useState('#EAE3D2');
  const [formPrimaryImage, setFormPrimaryImage] = useState('');
  const [formIsNew, setFormIsNew] = useState(true);
  const [formIsBestSeller, setFormIsBestSeller] = useState(false);
  const [formIsTrending, setFormIsTrending] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;

    fetch('/api/checkout/status')
      .then((res) => res.json())
      .then((data) => setGatewayStatus(data))
      .catch(() => setGatewayStatus(null));

    fetchAdminOrders().then(({ orders: liveOrders, tablesReady }) => {
      if (tablesReady) {
        setOrders(liveOrders);
        setOrdersSource('supabase');
      }
    });

    fetchAdminCustomers().then(({ customers: liveCustomers, tablesReady }) => {
      if (tablesReady) {
        setCustomers(liveCustomers);
        setCustomersSource('supabase');
      }
    });
  }, [isAdmin]);

  if (authLoading) {
    return (
      <div className="bg-[#FAF8F5] min-h-screen flex items-center justify-center p-6">
        <PageMeta title={`Admin — ${siteConfig.brandName}`} />
        <p className="text-sm text-[#6E6259]">Verifying administrator access...</p>
      </div>
    );
  }

  // Real Admin Auth Gate — never expose admin CRUD UI to unauthenticated or non-admin users
  if (!user || !isAdmin) {
    return (
      <div className="bg-[#FAF8F5] min-h-screen flex items-center justify-center p-4">
        <PageMeta title={`Admin Access Restricted — ${siteConfig.brandName}`} />
        <div className="max-w-lg w-full bg-white border border-[#E6E0D8] p-8 sm:p-10 space-y-5">
          <div className="w-12 h-12 bg-[#231917] text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
              {siteConfig.brandName} · Protected Workspace
            </p>
            <h1 className="font-editorial text-3xl font-medium text-[#141210] mt-1">
              {!user ? 'Admin Sign In Required' : 'Admin Access Restricted'}
            </h1>
          </div>

          {!user ? (
            <>
              <p className="text-sm text-[#5C4D44] leading-relaxed">
                This dashboard is protected by Supabase Authentication and role-based access control (<code>admin_roles</code>). Please sign in with an authorized store administrator account.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/login?redirect=/admin"
                  className="px-6 py-3 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Sign In as Admin
                </Link>
                <Link
                  to="/"
                  className="px-6 py-3 border border-[#E6E0D8] text-xs font-medium text-[#141210]"
                >
                  Return to Storefront
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-[#5C4D44] leading-relaxed">
                You are currently signed in as <strong>{user.email}</strong>, which does not currently hold an active entry in the <code>public.admin_roles</code> table.
              </p>
              <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D8] text-xs text-[#3B302B] space-y-2">
                <p className="font-semibold text-[#141210]">
                  To grant admin access to this account:
                </p>
                <p>
                  Run your database schema migration in the Supabase SQL Editor, then execute:
                </p>
                <pre className="p-3 bg-white border border-[#E6E0D8] overflow-x-auto text-[11px] text-[#141210]">
                  {`insert into public.admin_roles (user_id, role)\nvalues ('${user.id}', 'owner')\non conflict (user_id) do nothing;`}
                </pre>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="px-5 py-3 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Sign Out
                </button>
                <Link
                  to="/"
                  className="px-5 py-3 border border-[#E6E0D8] text-xs font-medium text-[#141210]"
                >
                  Return to Storefront
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const startAddProduct = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku(`HR-NEW-${Math.floor(100 + Math.random() * 899)}`);
    setFormCategory('kurtis');
    setFormPrice('1999');
    setFormOriginalPrice('2499');
    setFormStockCount('20');
    setFormFabric('100% Breathable Cotton');
    setFormCare('Cold gentle hand wash separately.');
    setFormSizes('XS, S, M, L, XL');
    setFormDescription('');
    setFormColorName('Warm Ivory');
    setFormColorHex('#EAE3D2');
    setFormPrimaryImage('');
    setFormIsNew(true);
    setFormIsBestSeller(false);
    setFormIsTrending(false);
    setStatusMessage('');
    setErrorMessage('');
    setActiveTab('add-product');
  };

  const startEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormSku(product.sku);
    setFormCategory(product.category);
    setFormPrice(String(product.price));
    setFormOriginalPrice(String(product.originalPrice ?? ''));
    setFormStockCount(String(product.stockCount));
    setFormFabric(product.fabric);
    setFormCare(product.careInstructions);
    setFormSizes(product.sizes.join(', '));
    setFormDescription(product.description);
    setFormColorName(product.colors[0]?.name ?? 'Neutral');
    setFormColorHex(product.colors[0]?.hex ?? '#CBB9A1');
    setFormPrimaryImage(product.primaryImage ?? '');
    setFormIsNew(Boolean(product.isNewArrival));
    setFormIsBestSeller(Boolean(product.isBestSeller));
    setFormIsTrending(Boolean(product.isTrending));
    setStatusMessage('');
    setErrorMessage('');
    setActiveTab('edit-product');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage('');
    setUploadingImage(true);
    const { publicUrl, error } = await uploadProductImageToStorage(file);
    setUploadingImage(false);
    if (error || !publicUrl) {
      setErrorMessage(
        error ||
          'Unable to upload image. Ensure the public "product-images" Storage bucket exists in Supabase.'
      );
      return;
    }
    setFormPrimaryImage(publicUrl);
    setStatusMessage('Product image uploaded to Supabase Storage.');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    setErrorMessage('');

    if (!formName.trim() || !formSku.trim()) {
      setErrorMessage('Product name and SKU are required.');
      return;
    }

    const priceNum = Math.max(1, Number(formPrice) || 1999);
    const origNum = Number(formOriginalPrice) || undefined;
    const stockNum = Math.max(0, Number(formStockCount) || 0);
    const stockStatus: StockStatus =
      stockNum === 0 ? 'Out of Stock' : stockNum <= 8 ? 'Low Stock' : 'In Stock';
    const discountPercent =
      origNum && origNum > priceNum
        ? Math.round(((origNum - priceNum) / origNum) * 100)
        : undefined;
    const parsedSizes = formSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setSavingProduct(true);

    if (editingProduct) {
      const updated: Product = {
        ...editingProduct,
        name: formName.trim(),
        sku: formSku.trim(),
        category: formCategory,
        categoryLabel: CATEGORY_LABEL_MAP[formCategory],
        price: priceNum,
        originalPrice: origNum && origNum > priceNum ? origNum : undefined,
        discountPercent,
        stockCount: stockNum,
        stockStatus,
        fabric: formFabric.trim(),
        careInstructions: formCare.trim() || editingProduct.careInstructions,
        sizes: parsedSizes.length > 0 ? parsedSizes : editingProduct.sizes,
        description: formDescription.trim() || editingProduct.description,
        primaryImage: formPrimaryImage.trim() || undefined,
        isNewArrival: formIsNew,
        isBestSeller: formIsBestSeller,
        isTrending: formIsTrending,
        colors: [
          { name: formColorName.trim() || 'Neutral', hex: formColorHex },
          ...editingProduct.colors.slice(1),
        ],
      };

      const { error } = await updateProduct(updated);
      setSavingProduct(false);
      if (error) {
        setErrorMessage(error);
        return;
      }
      setStatusMessage(`Updated "${updated.name}".`);
      setActiveTab('products');
      return;
    }

    const slug = `${formName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      sku: formSku.trim(),
      slug,
      name: formName.trim(),
      category: formCategory,
      categoryLabel: CATEGORY_LABEL_MAP[formCategory],
      price: priceNum,
      originalPrice: origNum && origNum > priceNum ? origNum : undefined,
      discountPercent,
      description:
        formDescription.trim() ||
        'Contemporary silhouette crafted in breathable natural fabric for everyday wear.',
      fabric: formFabric.trim(),
      careInstructions: formCare.trim() || 'Cold gentle hand wash separately.',
      sizes:
        parsedSizes.length > 0
          ? parsedSizes
          : formCategory === 'accessories'
            ? ['One Size']
            : ['XS', 'S', 'M', 'L', 'XL'],
      colors: [{ name: formColorName.trim() || 'Warm Ivory', hex: formColorHex }],
      stockStatus,
      stockCount: stockNum,
      rating: 4.8,
      reviewCount: 0,
      isNewArrival: formIsNew,
      isBestSeller: formIsBestSeller,
      isTrending: formIsTrending,
      popularityScore: 80,
      createdAt: new Date().toISOString().slice(0, 10),
      primaryImage: formPrimaryImage.trim() || undefined,
      silhouette:
        formCategory === 'dresses'
          ? 'dress-midi'
          : formCategory === 'tops'
            ? 'top-oversized'
            : formCategory === 'bottoms'
              ? 'bottom-trousers'
              : formCategory === 'co-ord-sets'
                ? 'coord-printed'
                : formCategory === 'accessories'
                  ? 'accessory-scarf'
                  : 'kurti-straight',
      patternType: 'solid',
      accentHex: formColorHex,
    };

    const { error } = await addProduct(newProduct);
    setSavingProduct(false);
    if (error) {
      setErrorMessage(error);
      return;
    }
    setStatusMessage(`Added "${newProduct.name}" to catalog.`);
    setActiveTab('products');
  };

  const handleSaveOrderUpdate = async (orderId: string) => {
    setErrorMessage('');
    setStatusMessage('');
    if (ordersSource === 'supabase') {
      setSavingOrder(true);
      const { error } = await updateAdminOrderStatus(orderId, {
        orderStatus: orderStatusDraft,
        courierName: courierDraft,
        trackingNumber: trackingDraft,
      });
      setSavingOrder(false);
      if (error) {
        setErrorMessage(error);
        return;
      }
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: orderStatusDraft,
              courierName: courierDraft.trim(),
              trackingNumber: trackingDraft.trim(),
            }
          : o
      )
    );
    setEditingOrderId(null);
    setStatusMessage('Order fulfillment status updated.');
  };

  const totalInventoryUnits = products.reduce((sum, p) => sum + p.stockCount, 0);
  const lowStockItems = products.filter((p) => p.stockCount <= 8);

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'overview',
      label: 'Dashboard Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'add-product', label: 'Add Product', icon: <Plus className="w-4 h-4" /> },
    {
      id: 'categories',
      label: 'Categories',
      icon: <FolderTree className="w-4 h-4" />,
    },
    { id: 'inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" /> },
    { id: 'orders', label: 'Website Orders', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageMeta
        title={`Admin Dashboard — ${siteConfig.brandName}`}
        description={`Authorized store management dashboard for ${siteConfig.brandName}.`}
      />

      {/* Top Admin Session Bar */}
      <div className="bg-[#231917] text-white px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            {catalogSource === 'supabase' ? (
              <ShieldCheck className="w-4 h-4 text-[#9FD3A8] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#E6C594] shrink-0" />
            )}
            <span>
              <strong>Admin Authenticated:</strong> {profile?.fullName || user.email} ·{' '}
              {catalogSource === 'supabase'
                ? 'Connected to live Supabase catalog'
                : 'Local catalog preview (run SQL migration & seed products for live DB sync)'}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/" className="underline text-white/90">
              View Storefront
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1 text-white/90 hover:text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 items-start">
          {/* Sidebar */}
          <aside className="bg-white border border-[#E6E0D8] p-4 space-y-1">
            <div className="px-3 py-2 pb-3 mb-2 border-b border-[#E6E0D8]">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#6E6259]">
                {siteConfig.brandName}
              </p>
              <p className="text-sm font-semibold text-[#141210]">Admin Workspace</p>
            </div>
            {navItems.map((item) => {
              const isActive =
                activeTab === item.id ||
                (item.id === 'products' && activeTab === 'edit-product');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStatusMessage('');
                    setErrorMessage('');
                    if (item.id === 'add-product') {
                      startAddProduct();
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors text-left ${
                    isActive
                      ? 'bg-[#231917] text-white'
                      : 'text-[#5C4D44] hover:bg-[#FAF8F5] hover:text-[#141210]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Workspace */}
          <div className="bg-white border border-[#E6E0D8] p-6 sm:p-8 space-y-6">
            {statusMessage && (
              <div className="p-3.5 bg-[#FAF8F5] border border-[#231917] text-xs font-medium text-[#141210] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#3C6E47] shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}
            {errorMessage && (
              <div className="p-3.5 bg-[#FDF3EF] border border-[#E3B4A4] text-xs font-medium text-[#7D2E18]">
                {errorMessage}
              </div>
            )}

            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D8] pb-5">
                  <div>
                    <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                      Dashboard Overview
                    </h1>
                    <p className="text-xs text-[#6E6259] mt-1">
                      Online store metrics and fulfillment overview for {siteConfig.brandName}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startAddProduct}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.12em]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Product</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 tabular-nums">
                  <div className="p-5 bg-[#FAF8F5] border border-[#E6E0D8]">
                    <p className="text-xs text-[#6E6259]">Catalog SKUs</p>
                    <p className="text-3xl font-semibold text-[#141210] mt-1">
                      {products.length}
                    </p>
                    <p className="text-[11px] text-[#6E6259] mt-1">
                      Source: {catalogSource === 'supabase' ? 'Supabase DB' : 'Local Preview'}
                    </p>
                  </div>
                  <div className="p-5 bg-[#FAF8F5] border border-[#E6E0D8]">
                    <p className="text-xs text-[#6E6259]">Total Inventory Units</p>
                    <p className="text-3xl font-semibold text-[#141210] mt-1">
                      {totalInventoryUnits}
                    </p>
                    <p className="text-[11px] text-[#8C5A3C] mt-1">
                      {lowStockItems.length} low-stock SKUs
                    </p>
                  </div>
                  <div className="p-5 bg-[#FAF8F5] border border-[#E6E0D8]">
                    <p className="text-xs text-[#6E6259]">Website Orders</p>
                    <p className="text-3xl font-semibold text-[#141210] mt-1">
                      {orders.length}
                    </p>
                    <p className="text-[11px] text-[#6E6259] mt-1">
                      {ordersSource === 'supabase' ? 'Live Razorpay orders' : 'Sample preview'}
                    </p>
                  </div>
                  <div className="p-5 bg-[#FAF8F5] border border-[#E6E0D8]">
                    <p className="text-xs text-[#6E6259]">Registered Customers</p>
                    <p className="text-3xl font-semibold text-[#141210] mt-1">
                      {customers.length}
                    </p>
                    <p className="text-[11px] text-[#6E6259] mt-1">
                      {customersSource === 'supabase' ? 'Live profiles' : 'Sample preview'}
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#231917] mb-3">
                    Recent Website Orders {ordersSource === 'demo' ? '(Sample Preview)' : ''}
                  </h2>
                  <div className="overflow-x-auto border border-[#E6E0D8]">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                        <tr>
                          <th className="py-3 px-4">Order #</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">City</th>
                          <th className="py-3 px-4">Total</th>
                          <th className="py-3 px-4">Payment</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0EBE4]">
                        {orders.slice(0, 8).map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 px-4 font-medium">{ord.orderNumber}</td>
                            <td className="py-3 px-4">{ord.customerName}</td>
                            <td className="py-3 px-4">{ord.city}</td>
                            <td className="py-3 px-4 font-semibold">
                              {formatINR(ord.totalAmount)}
                            </td>
                            <td className="py-3 px-4 capitalize">{ord.paymentStatus}</td>
                            <td className="py-3 px-4 capitalize">
                              {ord.status.replace('_', ' ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PRODUCTS LIST */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D8] pb-5">
                  <div>
                    <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                      Products ({products.length})
                    </h1>
                    <p className="text-xs text-[#6E6259] mt-1">
                      {catalogSource === 'supabase'
                        ? 'Synced with Supabase products table.'
                        : 'Running on local preview catalog until Supabase tables are populated.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {catalogSource === 'local' && (
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoCatalog();
                          setStatusMessage('Demo catalog restored to default 18 items.');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#E6E0D8] text-xs text-[#5C4D44] hover:text-[#141210]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Local Data</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={startAddProduct}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.12em]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Product</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto border border-[#E6E0D8]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                      <tr>
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Product Name</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBE4]">
                      {products.map((prod) => (
                        <tr key={prod.id}>
                          <td className="py-3 px-4 text-[#6E6259]">{prod.sku}</td>
                          <td className="py-3 px-4 font-medium text-[#141210]">
                            {prod.name}
                          </td>
                          <td className="py-3 px-4">{prod.categoryLabel}</td>
                          <td className="py-3 px-4 font-semibold">
                            {formatINR(prod.price)}
                          </td>
                          <td className="py-3 px-4">
                            {prod.stockCount} ({prod.stockStatus})
                          </td>
                          <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => startEditProduct(prod)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E6E0D8] hover:border-[#231917]"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const { error } = await deleteProduct(prod.id);
                                if (error) {
                                  setErrorMessage(error);
                                } else {
                                  setStatusMessage(`Removed "${prod.name}".`);
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E6E0D8] text-[#7D2E18] hover:border-[#7D2E18]"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3 & 4. ADD / EDIT PRODUCT */}
            {(activeTab === 'add-product' || activeTab === 'edit-product') && (
              <div className="space-y-6 max-w-2xl">
                <div className="border-b border-[#E6E0D8] pb-4">
                  <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                    {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product'}
                  </h1>
                  <p className="text-xs text-[#6E6259] mt-1">
                    Upload garment photography to Supabase Storage and manage sizes, pricing, and stock.
                  </p>
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Product Name *
                      </label>
                      <input
                        type="text"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g., Handwoven Linen Kurti"
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        SKU / Product ID *
                      </label>
                      <input
                        type="text"
                        value={formSku}
                        onChange={(e) => setFormSku(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Product Image URL + Supabase Storage Upload */}
                  <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D8] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-medium text-[#231917]">
                        Primary Product Image
                      </label>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#231917] text-white text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingImage ? 'Uploading...' : 'Upload to Supabase Storage'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      value={formPrimaryImage}
                      onChange={(e) => setFormPrimaryImage(e.target.value)}
                      placeholder="https://... or upload an image above"
                      className="w-full px-3.5 py-2 bg-white border border-[#E6E0D8] text-xs"
                    />
                    {formPrimaryImage && (
                      <div className="w-24 aspect-[3/4] bg-white border border-[#E6E0D8] overflow-hidden">
                        <img
                          src={formPrimaryImage}
                          alt="Product preview"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Category
                      </label>
                      <select
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value as CategorySlug)}
                        className="w-full px-3 py-2.5 border border-[#E6E0D8] text-sm bg-white"
                      >
                        {Object.entries(CATEGORY_LABEL_MAP).map(([slug, label]) => (
                          <option key={slug} value={slug}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Price (INR)
                      </label>
                      <input
                        type="number"
                        value={formPrice}
                        onChange={(e) => setFormPrice(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Original Price (INR)
                      </label>
                      <input
                        type="number"
                        value={formOriginalPrice}
                        onChange={(e) => setFormOriginalPrice(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Stock Count
                      </label>
                      <input
                        type="number"
                        value={formStockCount}
                        onChange={(e) => setFormStockCount(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Primary Shade Name
                      </label>
                      <input
                        type="text"
                        value={formColorName}
                        onChange={(e) => setFormColorName(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Shade Hex
                      </label>
                      <input
                        type="color"
                        value={formColorHex}
                        onChange={(e) => setFormColorHex(e.target.value)}
                        className="w-full h-[42px] px-1 py-1 border border-[#E6E0D8] bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Available Sizes (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={formSizes}
                        onChange={(e) => setFormSizes(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#231917] mb-1">
                        Fabric Composition
                      </label>
                      <input
                        type="text"
                        value={formFabric}
                        onChange={(e) => setFormFabric(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#231917] mb-1">
                      Care Instructions
                    </label>
                    <input
                      type="text"
                      value={formCare}
                      onChange={(e) => setFormCare(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#231917] mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#E6E0D8] text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap gap-5 pt-1 text-xs text-[#231917]">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formIsNew}
                        onChange={(e) => setFormIsNew(e.target.checked)}
                        className="accent-[#231917]"
                      />
                      <span>Mark as New Arrival</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formIsBestSeller}
                        onChange={(e) => setFormIsBestSeller(e.target.checked)}
                        className="accent-[#231917]"
                      />
                      <span>Mark as Best Seller</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formIsTrending}
                        onChange={(e) => setFormIsTrending(e.target.checked)}
                        className="accent-[#231917]"
                      />
                      <span>Mark as Trending</span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={savingProduct}
                      className="px-6 py-3 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-60"
                    >
                      {savingProduct
                        ? 'Saving...'
                        : editingProduct
                          ? 'Save Product Changes'
                          : 'Publish Product'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="px-6 py-3 border border-[#E6E0D8] text-xs font-medium text-[#5C4D44]"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* 5. CATEGORIES */}
            {activeTab === 'categories' && (
              <div className="space-y-6">
                <div className="border-b border-[#E6E0D8] pb-4">
                  <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                    Categories
                  </h1>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {demoAdminCategories.map((cat) => {
                    const count = products.filter((p) => p.category === cat.slug).length;
                    return (
                      <div key={cat.id} className="p-5 border border-[#E6E0D8] bg-[#FAF8F5]">
                        <div className="flex justify-between items-center">
                          <h2 className="text-base font-semibold text-[#141210]">{cat.name}</h2>
                          <span className="text-xs text-[#6E6259] tabular-nums">
                            {count} products
                          </span>
                        </div>
                        <p className="text-xs text-[#5C4D44] mt-1">{cat.description}</p>
                        <p className="text-[11px] text-[#8E837A] mt-2">
                          Slug: /category/{cat.slug}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. INVENTORY */}
            {activeTab === 'inventory' && (
              <div className="space-y-6">
                <div className="border-b border-[#E6E0D8] pb-4">
                  <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                    Inventory Control
                  </h1>
                  <p className="text-xs text-[#6E6259] mt-1">
                    Adjust garment stock counts across the catalog.
                  </p>
                </div>

                <div className="overflow-x-auto border border-[#E6E0D8]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                      <tr>
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Units</th>
                        <th className="py-3 px-4 text-right">Quick Adjust</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBE4]">
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 px-4 text-[#6E6259]">{p.sku}</td>
                          <td className="py-3 px-4 font-medium">{p.name}</td>
                          <td className="py-3 px-4">{p.stockStatus}</td>
                          <td className="py-3 px-4 font-semibold">{p.stockCount}</td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                const next = Math.max(0, p.stockCount - 1);
                                void updateProduct({
                                  ...p,
                                  stockCount: next,
                                  stockStatus:
                                    next === 0
                                      ? 'Out of Stock'
                                      : next <= 8
                                        ? 'Low Stock'
                                        : 'In Stock',
                                });
                              }}
                              className="px-2.5 py-1 border border-[#E6E0D8]"
                            >
                              -1
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const next = p.stockCount + 5;
                                void updateProduct({
                                  ...p,
                                  stockCount: next,
                                  stockStatus: next <= 8 ? 'Low Stock' : 'In Stock',
                                });
                              }}
                              className="px-2.5 py-1 border border-[#E6E0D8]"
                            >
                              +5
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 7. WEBSITE ORDERS & FULFILLMENT */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="border-b border-[#E6E0D8] pb-4">
                  <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                    Website Orders {ordersSource === 'demo' ? '(Sample Preview)' : ''}
                  </h1>
                  <p className="text-xs text-[#6E6259] mt-1">
                    {ordersSource === 'supabase'
                      ? 'Verified online orders with Razorpay payment references and shipment tracking.'
                      : 'Sample preview until your Supabase orders table is created.'}
                  </p>
                </div>

                <div className="overflow-x-auto border border-[#E6E0D8]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                      <tr>
                        <th className="py-3 px-4">Order #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Razorpay ID</th>
                        <th className="py-3 px-4">Status &amp; Tracking</th>
                        <th className="py-3 px-4 text-right">Fulfillment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBE4]">
                      {orders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 px-4 font-medium">
                            <p>{ord.orderNumber}</p>
                            <p className="text-[11px] text-[#6E6259]">{ord.createdAt}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#141210]">{ord.customerName}</p>
                            <p className="text-[11px] text-[#6E6259]">
                              {ord.city} · {ord.mobile}
                            </p>
                          </td>
                          <td className="py-3 px-4 font-semibold">
                            {formatINR(ord.totalAmount)} ({ord.itemsCount})
                          </td>
                          <td className="py-3 px-4 capitalize">{ord.paymentStatus}</td>
                          <td className="py-3 px-4 text-[#6E6259]">
                            {ord.razorpayPaymentId || '—'}
                          </td>
                          <td className="py-3 px-4">
                            {editingOrderId === ord.id ? (
                              <div className="space-y-1.5 min-w-[180px]">
                                <select
                                  value={orderStatusDraft}
                                  onChange={(e) =>
                                    setOrderStatusDraft(e.target.value as OrderStatus)
                                  }
                                  className="w-full px-2 py-1 border border-[#E6E0D8] bg-white text-xs"
                                >
                                  {ORDER_STATUS_OPTIONS.map((st) => (
                                    <option key={st} value={st}>
                                      {st.replace('_', ' ')}
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="text"
                                  value={courierDraft}
                                  onChange={(e) => setCourierDraft(e.target.value)}
                                  placeholder="Courier name"
                                  className="w-full px-2 py-1 border border-[#E6E0D8] text-xs"
                                />
                                <input
                                  type="text"
                                  value={trackingDraft}
                                  onChange={(e) => setTrackingDraft(e.target.value)}
                                  placeholder="Tracking number"
                                  className="w-full px-2 py-1 border border-[#E6E0D8] text-xs"
                                />
                              </div>
                            ) : (
                              <div>
                                <p className="font-medium capitalize text-[#141210]">
                                  {ord.status.replace('_', ' ')}
                                </p>
                                {ord.trackingNumber && (
                                  <p className="text-[11px] text-[#6E6259]">
                                    {ord.courierName || 'Courier'}: {ord.trackingNumber}
                                  </p>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {editingOrderId === ord.id ? (
                              <div className="space-x-2">
                                <button
                                  type="button"
                                  disabled={savingOrder}
                                  onClick={() => void handleSaveOrderUpdate(ord.id)}
                                  className="px-2.5 py-1 bg-[#231917] text-white text-xs"
                                >
                                  {savingOrder ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingOrderId(null)}
                                  className="px-2.5 py-1 border border-[#E6E0D8] text-xs"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingOrderId(ord.id);
                                  setOrderStatusDraft(ord.status);
                                  setCourierDraft(ord.courierName || '');
                                  setTrackingDraft(ord.trackingNumber || '');
                                }}
                                className="px-2.5 py-1 border border-[#E6E0D8] hover:border-[#231917] text-xs"
                              >
                                Update Tracking
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 8. CUSTOMERS */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <div className="border-b border-[#E6E0D8] pb-4">
                  <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                    Customers {customersSource === 'demo' ? '(Sample Preview)' : ''}
                  </h1>
                </div>

                <div className="overflow-x-auto border border-[#E6E0D8]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                      <tr>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Orders</th>
                        <th className="py-3 px-4">Total Spent</th>
                        <th className="py-3 px-4">Last Activity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBE4]">
                      {customers.map((cust) => (
                        <tr key={cust.id}>
                          <td className="py-3 px-4 font-medium">{cust.name}</td>
                          <td className="py-3 px-4 text-[#6E6259]">{cust.email || '—'}</td>
                          <td className="py-3 px-4">{cust.city}</td>
                          <td className="py-3 px-4">{cust.ordersCount}</td>
                          <td className="py-3 px-4 font-semibold">
                            {formatINR(cust.totalSpent)}
                          </td>
                          <td className="py-3 px-4 text-[#6E6259]">{cust.lastOrderDate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 9. STORE SETTINGS */}
            {activeTab === 'settings' && (
              <div className="space-y-6 max-w-2xl">
                <div className="border-b border-[#E6E0D8] pb-4">
                  <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                    Store Settings &amp; Integrations
                  </h1>
                  <p className="text-xs text-[#6E6259] mt-1">
                    Brand configuration in <code>src/config/siteConfig.ts</code> and server payment gateway status.
                  </p>
                </div>

                <dl className="divide-y divide-[#E6E0D8] border border-[#E6E0D8] text-sm">
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Brand Name</dt>
                    <dd className="font-semibold text-[#141210]">{siteConfig.brandName}</dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Tagline</dt>
                    <dd className="font-medium text-[#141210]">{siteConfig.tagline}</dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">
                      WhatsApp Customer Support Number
                      <span className="block text-[11px] text-[#8E837A]">
                        Support &amp; product enquiries only (orders are placed on website)
                      </span>
                    </dt>
                    <dd className="font-semibold text-[#141210] tabular-nums">
                      {siteConfig.whatsapp.displayNumber}
                    </dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Support Email</dt>
                    <dd className="font-medium text-[#141210]">{siteConfig.contact.supportEmail}</dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Razorpay Server Keys</dt>
                    <dd className="font-semibold text-[#141210]">
                      {gatewayStatus?.razorpayConfigured ? 'Configured' : 'Pending Secrets'}
                    </dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Supabase Service Role Key</dt>
                    <dd className="font-semibold text-[#141210]">
                      {gatewayStatus?.serverSupabaseConfigured ? 'Configured' : 'Pending Secrets'}
                    </dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Free Shipping Threshold</dt>
                    <dd className="font-semibold text-[#141210] tabular-nums">
                      {formatINR(siteConfig.shipping.freeShippingThreshold)}
                    </dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Standard Shipping Fee</dt>
                    <dd className="font-semibold text-[#141210] tabular-nums">
                      {formatINR(siteConfig.shipping.standardShippingFee)}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
