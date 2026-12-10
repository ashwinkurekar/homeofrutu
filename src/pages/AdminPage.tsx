import { useState } from 'react';
import {
  AlertTriangle,
  Boxes,
  FolderTree,
  LayoutDashboard,
  Package,
  Plus,
  RotateCcw,
  Settings,
  ShoppingCart,
  Users,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import {
  demoAdminCategories,
  demoAdminCustomers,
  demoAdminOrders,
} from '@/src/data/adminDemoData';
import { CategorySlug, Product, StockStatus } from '@/src/types/store';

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

export function AdminPage() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    resetDemoCatalog,
  } = useCatalog();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Form state for Add / Edit Product
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState<CategorySlug>('kurtis');
  const [formPrice, setFormPrice] = useState('1999');
  const [formOriginalPrice, setFormOriginalPrice] = useState('2499');
  const [formStockCount, setFormStockCount] = useState('20');
  const [formFabric, setFormFabric] = useState('100% Pure Cambric Cotton');
  const [formDescription, setFormDescription] = useState('');
  const [formColorName, setFormColorName] = useState('Warm Ivory');
  const [formColorHex, setFormColorHex] = useState('#EAE3D2');

  const startAddProduct = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku(`HR-NEW-${Math.floor(100 + Math.random() * 899)}`);
    setFormCategory('kurtis');
    setFormPrice('1999');
    setFormOriginalPrice('2499');
    setFormStockCount('20');
    setFormFabric('100% Breathable Cotton');
    setFormDescription('');
    setFormColorName('Warm Ivory');
    setFormColorHex('#EAE3D2');
    setStatusMessage('');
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
    setFormDescription(product.description);
    setFormColorName(product.colors[0]?.name ?? 'Neutral');
    setFormColorHex(product.colors[0]?.hex ?? '#CBB9A1');
    setStatusMessage('');
    setActiveTab('edit-product');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formSku.trim()) {
      setStatusMessage('Product name and SKU are required.');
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

    if (editingProduct) {
      updateProduct({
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
        description: formDescription.trim() || editingProduct.description,
        colors: [
          { name: formColorName.trim() || 'Neutral', hex: formColorHex },
          ...editingProduct.colors.slice(1),
        ],
      });
      setStatusMessage(`Updated "${formName.trim()}" in demo catalog.`);
      setActiveTab('products');
      return;
    }

    const slug = `${formName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const newProduct: Product = {
      id: `prod-demo-${Date.now()}`,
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
      careInstructions: 'Cold gentle hand wash separately.',
      sizes: formCategory === 'accessories' ? ['One Size'] : ['XS', 'S', 'M', 'L', 'XL'],
      colors: [{ name: formColorName.trim() || 'Warm Ivory', hex: formColorHex }],
      stockStatus,
      stockCount: stockNum,
      rating: 4.8,
      reviewCount: 1,
      isNewArrival: true,
      popularityScore: 80,
      createdAt: new Date().toISOString().slice(0, 10),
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

    addProduct(newProduct);
    setStatusMessage(`Added "${newProduct.name}" to demo catalog.`);
    setActiveTab('products');
  };

  const totalInventoryUnits = products.reduce((sum, p) => sum + p.stockCount, 0);
  const lowStockItems = products.filter((p) => p.stockCount <= 8);

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'add-product', label: 'Add Product', icon: <Plus className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <FolderTree className="w-4 h-4" /> },
    { id: 'inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders (Demo)', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'customers', label: 'Customers (Demo)', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Store Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageMeta
        title={`Admin Preview — ${siteConfig.brandName}`}
        description={`Frontend admin workspace preparation for ${siteConfig.brandName}.`}
      />

      {/* Security / Demo Warning Banner */}
      <div className="bg-[#231917] text-white px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#E6C594] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Admin Frontend Preview (Demo Data Only):</strong> Authentication and Role-Based Access Control are NOT enabled yet. Protect `/admin` with Supabase Auth + RLS before deploying publicly.
            </span>
          </div>
          <Link to="/" className="underline text-white/90 whitespace-nowrap shrink-0">
            Return to Storefront
          </Link>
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
              <div className="p-3.5 bg-[#FAF8F5] border border-[#231917] text-xs font-medium text-[#141210]">
                {statusMessage}
              </div>
            )}

            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D8] pb-5">
                  <div>
                    <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                      Dashboard Overview (Demo)
                    </h1>
                    <p className="text-xs text-[#6E6259] mt-1">
                      Supabase-ready admin metrics preview for {siteConfig.brandName}.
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
                    <p className="text-[11px] text-[#6E6259] mt-1">Across 6 categories</p>
                  </div>
                  <div className="p-5 bg-[#FAF8F5] border border-[#E6E0D8]">
                    <p className="text-xs text-[#6E6259]">Demo Inventory Units</p>
                    <p className="text-3xl font-semibold text-[#141210] mt-1">
                      {totalInventoryUnits}
                    </p>
                    <p className="text-[11px] text-[#8C5A3C] mt-1">
                      {lowStockItems.length} low-stock SKUs
                    </p>
                  </div>
                  <div className="p-5 bg-[#FAF8F5] border border-[#E6E0D8]">
                    <p className="text-xs text-[#6E6259]">Sample WhatsApp Orders</p>
                    <p className="text-3xl font-semibold text-[#141210] mt-1">
                      {demoAdminOrders.length}
                    </p>
                    <p className="text-[11px] text-[#6E6259] mt-1">Demo order records</p>
                  </div>
                  <div className="p-5 bg-[#FAF8F5] border border-[#E6E0D8]">
                    <p className="text-xs text-[#6E6259]">Sample Customers</p>
                    <p className="text-3xl font-semibold text-[#141210] mt-1">
                      {demoAdminCustomers.length}
                    </p>
                    <p className="text-[11px] text-[#6E6259] mt-1">Demo customer profiles</p>
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#231917] mb-3">
                    Recent Demo WhatsApp Orders
                  </h2>
                  <div className="overflow-x-auto border border-[#E6E0D8]">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                        <tr>
                          <th className="py-3 px-4">Order #</th>
                          <th className="py-3 px-4">Customer</th>
                          <th className="py-3 px-4">City</th>
                          <th className="py-3 px-4">Total</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0EBE4]">
                        {demoAdminOrders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 px-4 font-medium">{ord.orderNumber}</td>
                            <td className="py-3 px-4">{ord.customerName}</td>
                            <td className="py-3 px-4">{ord.city}</td>
                            <td className="py-3 px-4 font-semibold">
                              {formatINR(ord.totalAmount)}
                            </td>
                            <td className="py-3 px-4">{ord.status}</td>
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
                      Changes made here update the storefront demo session in LocalStorage.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoCatalog();
                        setStatusMessage('Demo catalog restored to default 18 items.');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#E6E0D8] text-xs text-[#5C4D44] hover:text-[#141210]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Demo Data</span>
                    </button>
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
                              onClick={() => {
                                deleteProduct(prod.id);
                                setStatusMessage(`Removed "${prod.name}" from demo catalog.`);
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
                    Structured fields align 1:1 with the future Supabase `products` table.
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

                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em]"
                    >
                      {editingProduct ? 'Save Product Changes' : 'Add Product to Demo Store'}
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
                    Categories (Demo)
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
                        <p className="text-[11px] text-[#8E837A] mt-2">Slug: /category/{cat.slug}</p>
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
                    Inventory Control (Demo)
                  </h1>
                  <p className="text-xs text-[#6E6259] mt-1">
                    Adjust stock levels quickly in frontend preview mode.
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
                                updateProduct({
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
                                updateProduct({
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

            {/* 7. ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="border-b border-[#E6E0D8] pb-4">
                  <h1 className="font-editorial text-3xl font-medium text-[#141210]">
                    WhatsApp Orders (Demo Data)
                  </h1>
                  <p className="text-xs text-[#6E6259] mt-1">
                    Illustrative order log showing how WhatsApp checkout requests will map into Supabase orders.
                  </p>
                </div>

                <div className="overflow-x-auto border border-[#E6E0D8]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                      <tr>
                        <th className="py-3 px-4">Order #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Mobile</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBE4]">
                      {demoAdminOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 px-4 font-medium">{ord.orderNumber}</td>
                          <td className="py-3 px-4">{ord.customerName}</td>
                          <td className="py-3 px-4">{ord.mobile}</td>
                          <td className="py-3 px-4">{ord.itemsCount}</td>
                          <td className="py-3 px-4 font-semibold">{formatINR(ord.totalAmount)}</td>
                          <td className="py-3 px-4">{ord.status}</td>
                          <td className="py-3 px-4 text-[#6E6259]">{ord.createdAt}</td>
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
                    Customers (Demo Data)
                  </h1>
                </div>

                <div className="overflow-x-auto border border-[#E6E0D8]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-[#6E6259] uppercase">
                      <tr>
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Orders</th>
                        <th className="py-3 px-4">Total Spent</th>
                        <th className="py-3 px-4">Last Order</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0EBE4]">
                      {demoAdminCustomers.map((cust) => (
                        <tr key={cust.id}>
                          <td className="py-3 px-4 font-medium">{cust.name}</td>
                          <td className="py-3 px-4">{cust.city}</td>
                          <td className="py-3 px-4">{cust.ordersCount}</td>
                          <td className="py-3 px-4 font-semibold">{formatINR(cust.totalSpent)}</td>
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
                    Store Settings (Central Config Readout)
                  </h1>
                  <p className="text-xs text-[#6E6259] mt-1">
                    Managed centrally in <code>src/config/siteConfig.ts</code> until connected to Supabase store settings.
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
                    <dt className="text-[#6E6259]">WhatsApp Ordering Number</dt>
                    <dd className="font-semibold text-[#141210] tabular-nums">
                      {siteConfig.whatsapp.displayNumber}
                    </dd>
                  </div>
                  <div className="p-4 flex justify-between gap-4">
                    <dt className="text-[#6E6259]">Support Email</dt>
                    <dd className="font-medium text-[#141210]">{siteConfig.contact.supportEmail}</dd>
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
