import { supabase } from '@/src/lib/supabaseClient';
import {
  AdminCustomerRecord,
  AdminOrderRecord,
  CategorySlug,
  OrderRecord,
  OrderStatus,
  Product,
  ProductColorOption,
  SavedAddress,
  StockStatus,
} from '@/src/types/store';

export function isMissingRelationError(
  err: { code?: string; message?: string } | null
): boolean {
  if (!err) return false;
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    Boolean(err.message?.toLowerCase().includes('does not exist'))
  );
}

const CATEGORY_LABEL_MAP: Record<CategorySlug, string> = {
  kurtis: 'Kurtis',
  dresses: 'Dresses',
  tops: 'Tops',
  bottoms: 'Bottoms',
  'co-ord-sets': 'Co-ord Sets',
  accessories: 'Accessories',
};

function mapProductRow(row: Record<string, unknown>): Product {
  const catRel = row.categories as { slug?: string; name?: string } | null;
  const rawSlug = String(catRel?.slug || row.category_slug || 'kurtis') as CategorySlug;
  const category: CategorySlug = CATEGORY_LABEL_MAP[rawSlug] ? rawSlug : 'kurtis';
  const stockCount = Number(row.stock_count ?? 0);
  const stockStatus: StockStatus =
    (row.stock_status as StockStatus) ||
    (stockCount === 0 ? 'Out of Stock' : stockCount <= 8 ? 'Low Stock' : 'In Stock');
  const price = Number(row.price ?? 0);
  const originalPrice = row.original_price ? Number(row.original_price) : undefined;
  const discountPercent =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : row.discount_percent
        ? Number(row.discount_percent)
        : undefined;

  const rawColors = Array.isArray(row.colors)
    ? (row.colors as ProductColorOption[])
    : [{ name: 'Warm Ivory', hex: '#EAE3D2' }];
  const rawSizes = Array.isArray(row.sizes)
    ? (row.sizes as string[])
    : ['XS', 'S', 'M', 'L', 'XL'];

  return {
    id: String(row.id),
    sku: String(row.sku ?? ''),
    slug: String(row.slug ?? ''),
    name: String(row.name ?? ''),
    category,
    categoryId: row.category_id ? String(row.category_id) : undefined,
    categoryLabel: String(catRel?.name || CATEGORY_LABEL_MAP[category]),
    price,
    originalPrice: originalPrice && originalPrice > price ? originalPrice : undefined,
    discountPercent,
    description: String(row.description ?? ''),
    fabric: String(row.fabric ?? '100% Natural Breathable Weave'),
    careInstructions: String(
      row.care_instructions ?? 'Cold gentle hand wash separately.'
    ),
    sizes: rawSizes,
    colors: rawColors,
    stockStatus,
    stockCount,
    rating: Number(row.rating ?? 4.8),
    reviewCount: Number(row.review_count ?? 0),
    isNewArrival: Boolean(row.is_new_arrival),
    isBestSeller: Boolean(row.is_best_seller),
    isTrending: Boolean(row.is_trending),
    popularityScore: Number(row.popularity_score ?? 80),
    createdAt: String(row.created_at ?? new Date().toISOString().slice(0, 10)).slice(
      0,
      10
    ),
    primaryImage: row.primary_image ? String(row.primary_image) : undefined,
    silhouette:
      (row.silhouette as Product['silhouette']) ||
      (category === 'dresses'
        ? 'dress-midi'
        : category === 'tops'
          ? 'top-oversized'
          : category === 'bottoms'
            ? 'bottom-trousers'
            : category === 'co-ord-sets'
              ? 'coord-printed'
              : category === 'accessories'
                ? 'accessory-scarf'
                : 'kurti-straight'),
    patternType: (row.pattern_type as Product['patternType']) || 'solid',
    accentHex: row.accent_hex ? String(row.accent_hex) : rawColors[0]?.hex || '#EAE3D2',
  };
}

export async function fetchStorefrontProducts(): Promise<{
  products: Product[];
  tablesReady: boolean;
}> {
  if (!supabase) return { products: [], tablesReady: false };

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      *,
      categories (slug, name)
    `
    )
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { products: [], tablesReady: false };
    }
    return { products: [], tablesReady: false };
  }

  return {
    tablesReady: true,
    products: (data ?? []).map((row) => mapProductRow(row as Record<string, unknown>)),
  };
}

export async function upsertAdminProductInSupabase(
  product: Product,
  isNew: boolean
): Promise<{ product?: Product; error?: string; missingTables?: boolean }> {
  if (!supabase) return { error: 'Supabase is not configured.' };

  // Resolve category_id by slug if available
  const { data: catRow, error: catErr } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', product.category)
    .maybeSingle();

  if (catErr && isMissingRelationError(catErr)) {
    return { missingTables: true, error: 'Database tables not created yet.' };
  }

  const payload = {
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    category_id: catRow?.id ?? product.categoryId ?? null,
    price: product.price,
    original_price: product.originalPrice ?? null,
    discount_percent: product.discountPercent ?? null,
    description: product.description,
    fabric: product.fabric,
    care_instructions: product.careInstructions,
    sizes: product.sizes,
    colors: product.colors,
    stock_status: product.stockStatus,
    stock_count: product.stockCount,
    is_new_arrival: Boolean(product.isNewArrival),
    is_best_seller: Boolean(product.isBestSeller),
    is_trending: Boolean(product.isTrending),
    is_active: true,
    primary_image: product.primaryImage ?? null,
    silhouette: product.silhouette,
    pattern_type: product.patternType ?? 'solid',
    accent_hex: product.accentHex ?? product.colors[0]?.hex ?? '#EAE3D2',
  };

  if (isNew) {
    const { data, error } = await supabase
      .from('products')
      .insert(payload)
      .select('*, categories(slug, name)')
      .single();

    if (error) {
      if (isMissingRelationError(error)) {
        return { missingTables: true, error: 'Products table not created yet.' };
      }
      return { error: error.message };
    }
    return { product: mapProductRow(data as Record<string, unknown>) };
  }

  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', product.id)
    .select('*, categories(slug, name)')
    .single();

  if (error) {
    if (isMissingRelationError(error)) {
      return { missingTables: true, error: 'Products table not created yet.' };
    }
    return { error: error.message };
  }
  return { product: mapProductRow(data as Record<string, unknown>) };
}

export async function deleteAdminProductInSupabase(
  productId: string
): Promise<{ error?: string; missingTables?: boolean }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) {
    if (isMissingRelationError(error)) {
      return { missingTables: true };
    }
    return { error: error.message };
  }
  return {};
}

export async function fetchCustomerAddresses(userId: string): Promise<{
  addresses: SavedAddress[];
  tablesReady: boolean;
}> {
  if (!supabase) return { addresses: [], tablesReady: false };

  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { addresses: [], tablesReady: false };
    }
    throw new Error(error.message);
  }

  return {
    tablesReady: true,
    addresses: (data ?? []).map((row) => ({
      id: row.id,
      userId: row.user_id,
      label: row.label,
      recipientName: row.recipient_name,
      phone: row.phone,
      addressLine1: row.address_line_1,
      addressLine2: row.address_line_2 ?? '',
      city: row.city,
      state: row.state,
      pinCode: row.pin_code,
      isDefault: Boolean(row.is_default),
    })),
  };
}

export async function saveCustomerAddress(
  userId: string,
  addr: Omit<SavedAddress, 'id' | 'userId'>
): Promise<{ address?: SavedAddress; error?: string }> {
  if (!supabase) return { error: 'Supabase client is not configured.' };

  if (addr.isDefault) {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId);
  }

  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: userId,
      label: addr.label.trim() || 'Home',
      recipient_name: addr.recipientName.trim(),
      phone: addr.phone.trim(),
      address_line_1: addr.addressLine1.trim(),
      address_line_2: addr.addressLine2?.trim() || '',
      city: addr.city.trim(),
      state: addr.state.trim(),
      pin_code: addr.pinCode.trim(),
      is_default: addr.isDefault,
    })
    .select('*')
    .single();

  if (error) {
    return {
      error: isMissingRelationError(error)
        ? 'The addresses table is not created in Supabase yet. Run the SQL migration first.'
        : error.message,
    };
  }

  return {
    address: {
      id: data.id,
      userId: data.user_id,
      label: data.label,
      recipientName: data.recipient_name,
      phone: data.phone,
      addressLine1: data.address_line_1,
      addressLine2: data.address_line_2 ?? '',
      city: data.city,
      state: data.state,
      pinCode: data.pin_code,
      isDefault: Boolean(data.is_default),
    },
  };
}

export async function deleteCustomerAddress(
  addressId: string
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase client is not configured.' };
  const { error } = await supabase.from('addresses').delete().eq('id', addressId);
  return error ? { error: error.message } : {};
}

export async function fetchCustomerOrders(userId: string): Promise<{
  orders: OrderRecord[];
  tablesReady: boolean;
}> {
  if (!supabase) return { orders: [], tablesReady: false };

  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (*),
      payments (*)
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { orders: [], tablesReady: false };
    }
    throw new Error(error.message);
  }

  return {
    tablesReady: true,
    orders: (data ?? []).map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      userId: row.user_id,
      shippingName: row.shipping_name,
      shippingPhone: row.shipping_phone,
      shippingAddress: row.shipping_address,
      shippingCity: row.shipping_city,
      shippingState: row.shipping_state,
      shippingPinCode: row.shipping_pin_code,
      notes: row.notes ?? '',
      subtotal: row.subtotal,
      shippingFee: row.shipping_fee,
      totalAmount: row.total_amount,
      orderStatus: row.order_status,
      paymentStatus: row.payment_status,
      trackingNumber: row.tracking_number ?? '',
      courierName: row.courier_name ?? '',
      createdAt: row.created_at,
      items: Array.isArray(row.order_items)
        ? row.order_items.map((item: Record<string, unknown>) => ({
            id: String(item.id),
            productId: (item.product_id as string | null) ?? null,
            productName: String(item.product_name),
            sku: String(item.sku),
            selectedSize: String(item.selected_size),
            selectedColorName: String(item.selected_color_name),
            unitPrice: Number(item.unit_price),
            quantity: Number(item.quantity),
            lineTotal: Number(item.line_total),
          }))
        : [],
      payment:
        Array.isArray(row.payments) && row.payments[0]
          ? {
              id: String(row.payments[0].id),
              provider: String(row.payments[0].provider),
              razorpayOrderId: (row.payments[0].razorpay_order_id as string | null) ?? null,
              razorpayPaymentId:
                (row.payments[0].razorpay_payment_id as string | null) ?? null,
              amountPaise: Number(row.payments[0].amount_paise),
              currency: String(row.payments[0].currency),
              method: (row.payments[0].method as string | null) ?? null,
              status: row.payments[0].status,
              verifiedAt: (row.payments[0].verified_at as string | null) ?? null,
            }
          : null,
    })),
  };
}

export async function fetchAdminOrders(): Promise<{
  orders: AdminOrderRecord[];
  tablesReady: boolean;
}> {
  if (!supabase) return { orders: [], tablesReady: false };

  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (id, quantity),
      payments (razorpay_payment_id)
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    if (isMissingRelationError(error)) {
      return { orders: [], tablesReady: false };
    }
    return { orders: [], tablesReady: false };
  }

  return {
    tablesReady: true,
    orders: (data ?? []).map((row) => {
      const itemsArr = Array.isArray(row.order_items) ? row.order_items : [];
      const itemsCount = itemsArr.reduce(
        (sum: number, item: { quantity?: number }) => sum + Number(item.quantity ?? 1),
        0
      );
      const payArr = Array.isArray(row.payments) ? row.payments : [];
      return {
        id: String(row.id),
        orderNumber: String(row.order_number),
        customerName: String(row.shipping_name),
        mobile: String(row.shipping_phone),
        city: String(row.shipping_city),
        itemsCount,
        totalAmount: Number(row.total_amount),
        paymentStatus: row.payment_status,
        razorpayPaymentId: payArr[0]?.razorpay_payment_id ?? undefined,
        status: row.order_status,
        courierName: row.courier_name ?? '',
        trackingNumber: row.tracking_number ?? '',
        createdAt: String(row.created_at).slice(0, 16).replace('T', ' '),
      };
    }),
  };
}

export async function updateAdminOrderStatus(
  orderId: string,
  updates: {
    orderStatus: OrderStatus;
    courierName?: string;
    trackingNumber?: string;
  }
): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const { error } = await supabase
    .from('orders')
    .update({
      order_status: updates.orderStatus,
      courier_name: updates.courierName?.trim() || null,
      tracking_number: updates.trackingNumber?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', orderId);

  return error ? { error: error.message } : {};
}

export async function fetchAdminCustomers(): Promise<{
  customers: AdminCustomerRecord[];
  tablesReady: boolean;
}> {
  if (!supabase) return { customers: [], tablesReady: false };

  const { data: profiles, error: profErr } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, created_at')
    .order('created_at', { ascending: false });

  if (profErr) {
    if (isMissingRelationError(profErr)) {
      return { customers: [], tablesReady: false };
    }
    return { customers: [], tablesReady: false };
  }

  const { data: orders } = await supabase
    .from('orders')
    .select('user_id, total_amount, shipping_city, created_at');

  const statsMap = new Map<
    string,
    { count: number; spent: number; city: string; lastDate: string }
  >();

  if (Array.isArray(orders)) {
    for (const o of orders) {
      const uid = String(o.user_id);
      const prev = statsMap.get(uid) || {
        count: 0,
        spent: 0,
        city: String(o.shipping_city || '—'),
        lastDate: String(o.created_at).slice(0, 10),
      };
      statsMap.set(uid, {
        count: prev.count + 1,
        spent: prev.spent + Number(o.total_amount || 0),
        city: prev.city !== '—' ? prev.city : String(o.shipping_city || '—'),
        lastDate:
          String(o.created_at).slice(0, 10) > prev.lastDate
            ? String(o.created_at).slice(0, 10)
            : prev.lastDate,
      });
    }
  }

  return {
    tablesReady: true,
    customers: (profiles ?? []).map((p) => {
      const st = statsMap.get(String(p.id));
      return {
        id: String(p.id),
        name: String(p.full_name || 'Customer'),
        mobile: String(p.phone || '—'),
        email: String(p.email || ''),
        city: st?.city || '—',
        ordersCount: st?.count ?? 0,
        totalSpent: st?.spent ?? 0,
        lastOrderDate: st?.lastDate || String(p.created_at).slice(0, 10),
      };
    }),
  };
}

export async function uploadProductImageToStorage(
  file: File
): Promise<{ publicUrl?: string; error?: string }> {
  if (!supabase) return { error: 'Supabase is not configured.' };
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from('product-images')
    .upload(filePath, file, { upsert: false });

  if (uploadErr) {
    return { error: uploadErr.message };
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
  return { publicUrl: data.publicUrl };
}
