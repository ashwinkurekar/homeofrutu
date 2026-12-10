export type CategorySlug =
  | 'kurtis'
  | 'dresses'
  | 'tops'
  | 'bottoms'
  | 'co-ord-sets'
  | 'accessories';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface ProductColorOption {
  name: string;
  hex: string;
}

export type GarmentSilhouette =
  | 'kurti-straight'
  | 'kurti-anarkali'
  | 'kurti-embroidered'
  | 'dress-summer'
  | 'dress-midi'
  | 'top-ribbed'
  | 'top-oversized'
  | 'bottom-trousers'
  | 'bottom-straight'
  | 'bottom-palazzo'
  | 'coord-printed'
  | 'accessory-scarf'
  | 'accessory-belt';

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: CategorySlug;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  description: string;
  fabric: string;
  careInstructions: string;
  sizes: string[];
  colors: ProductColorOption[];
  stockStatus: StockStatus;
  stockCount: number;
  rating: number;
  reviewCount: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  popularityScore: number;
  createdAt: string;
  /** Primary studio photograph if available, otherwise uses bespoke garment silhouette plate */
  primaryImage?: string;
  /** Optional alternate photograph or focal position */
  imageFocalPosition?: string;
  /** Bespoke studio SVG garment illustration type for rich, distinct product visuals */
  silhouette: GarmentSilhouette;
  patternType?: 'floral' | 'geometric' | 'solid' | 'striped' | 'embroidered';
  accentHex?: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  sku: string;
  slug: string;
  name: string;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  selectedSize: string;
  selectedColor: ProductColorOption;
  quantity: number;
  primaryImage?: string;
  silhouette: GarmentSilhouette;
  patternType?: 'floral' | 'geometric' | 'solid' | 'striped' | 'embroidered';
  accentHex?: string;
}

export interface CustomerOrderDetails {
  customerName: string;
  mobileNumber: string;
  deliveryAddress: string;
  city: string;
  state: string;
  pinCode: string;
  notes?: string;
}

export interface AdminCategoryRecord {
  id: string;
  name: string;
  slug: CategorySlug;
  description: string;
  displayOrder: number;
}

export interface AdminOrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  mobile: string;
  city: string;
  itemsCount: number;
  totalAmount: number;
  channel: 'WhatsApp';
  status: 'Pending Confirmation' | 'Confirmed' | 'Dispatched' | 'Delivered';
  createdAt: string;
}

export interface AdminCustomerRecord {
  id: string;
  name: string;
  mobile: string;
  email: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
}
