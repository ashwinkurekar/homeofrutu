import { siteConfig, formatINR } from '@/src/config/siteConfig';
import { CartItem, CustomerOrderDetails, Product, ProductColorOption } from '@/src/types/store';

function buildWhatsAppLink(message: string, targetBaseUrl: string = siteConfig.whatsapp.baseUrl): string {
  return `${targetBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildSupportWhatsAppUrl(customGreeting?: string): string {
  const message = customGreeting ?? siteConfig.whatsapp.defaultGreeting;
  return buildWhatsAppLink(message);
}

export function buildBuyNowWhatsAppMessage(params: {
  product: Product;
  selectedSize: string;
  selectedColor: ProductColorOption;
  quantity: number;
}): string {
  const { product, selectedSize, selectedColor, quantity } = params;
  const lineTotal = product.price * quantity;

  return [
    `NEW BUY NOW REQUEST — ${siteConfig.brandName}`,
    '',
    `Product Name: ${product.name}`,
    `Product ID / SKU: ${product.sku}`,
    `Selected Size: ${selectedSize}`,
    `Selected Colour: ${selectedColor.name}`,
    `Quantity: ${quantity}`,
    `Unit Price: ${formatINR(product.price)}`,
    `Estimated Item Total: ${formatINR(lineTotal)}`,
    '',
    'Please confirm availability, shipping charges, and order details.',
  ].join('\n');
}

export function buildBuyNowWhatsAppUrl(params: {
  product: Product;
  selectedSize: string;
  selectedColor: ProductColorOption;
  quantity: number;
}): string {
  return buildWhatsAppLink(buildBuyNowWhatsAppMessage(params));
}

export function buildCartOrderWhatsAppMessage(params: {
  customer: CustomerOrderDetails;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}): string {
  const { customer, items, subtotal, shipping, total } = params;

  const itemLines = items
    .map((item, idx) => {
      return [
        `${idx + 1}. ${item.name}`,
        `   Product ID: ${item.sku}`,
        `   Size: ${item.selectedSize}`,
        `   Colour: ${item.selectedColor.name}`,
        `   Quantity: ${item.quantity}`,
        `   Price: ${formatINR(item.price * item.quantity)} (${formatINR(item.price)} each)`,
      ].join('\n');
    })
    .join('\n\n');

  return [
    'NEW ORDER REQUEST',
    '',
    `Customer Name: ${customer.customerName.trim()}`,
    `Mobile Number: ${customer.mobileNumber.trim()}`,
    `Delivery Address: ${customer.deliveryAddress.trim()}`,
    `City: ${customer.city.trim()}, ${customer.state.trim()}`,
    `PIN Code: ${customer.pinCode.trim()}`,
    customer.notes?.trim() ? `Order Notes: ${customer.notes.trim()}` : null,
    '',
    'ORDER ITEMS:',
    '',
    itemLines,
    '',
    `Subtotal: ${formatINR(subtotal)}`,
    `Shipping: ${shipping === 0 ? 'FREE (₹0)' : formatINR(shipping)}`,
    `Estimated Total: ${formatINR(total)}`,
    '',
    'Please confirm availability and order details.',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}

export function buildCartOrderWhatsAppUrl(params: {
  customer: CustomerOrderDetails;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}): string {
  return buildWhatsAppLink(buildCartOrderWhatsAppMessage(params));
}

export function buildShareCartWhatsAppMessage(params: {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}): string {
  const { items, subtotal, shipping, total } = params;

  const itemLines = items
    .map((item, idx) => {
      return [
        `${idx + 1}. ${item.name} (${item.sku})`,
        `   Size: ${item.selectedSize} | Colour: ${item.selectedColor.name} | Qty: ${item.quantity} | ${formatINR(
          item.price * item.quantity
        )}`,
      ].join('\n');
    })
    .join('\n\n');

  return [
    `${siteConfig.brandName} — SHARED SHOPPING CART`,
    '',
    itemLines,
    '',
    `Subtotal: ${formatINR(subtotal)}`,
    `Estimated Shipping: ${shipping === 0 ? 'FREE (₹0)' : formatINR(shipping)}`,
    `Estimated Total: ${formatINR(total)}`,
    '',
    `Order via WhatsApp: ${siteConfig.whatsapp.displayNumber}`,
  ].join('\n');
}

export function buildShareCartWhatsAppUrl(params: {
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}): string {
  return buildWhatsAppLink(buildShareCartWhatsAppMessage(params), 'https://wa.me/');
}
