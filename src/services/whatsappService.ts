import { siteConfig, formatINR } from '@/src/config/siteConfig';
import { Product } from '@/src/types/store';

function buildWhatsAppLink(message: string): string {
  return `${siteConfig.whatsapp.baseUrl}?text=${encodeURIComponent(message)}`;
}

/**
 * Customer support & general assistance WhatsApp link.
 * WhatsApp is strictly for support and enquiries — all orders are placed via website checkout.
 */
export function buildSupportWhatsAppUrl(customGreeting?: string): string {
  const message = customGreeting ?? siteConfig.whatsapp.defaultGreeting;
  return buildWhatsAppLink(message);
}

/**
 * Product enquiry WhatsApp link for sizing, fabric, or stock questions.
 * Does NOT submit or place an order.
 */
export function buildProductEnquiryWhatsAppUrl(params: {
  product: Product;
  selectedSize?: string;
  selectedColorName?: string;
}): string {
  const { product, selectedSize, selectedColorName } = params;

  const lines = [
    `PRODUCT ENQUIRY — ${siteConfig.brandName}`,
    '',
    `Product Name: ${product.name}`,
    `Product ID / SKU: ${product.sku}`,
    `Listed Price: ${formatINR(product.price)}`,
    selectedSize ? `Size of Interest: ${selectedSize}` : null,
    selectedColorName ? `Shade of Interest: ${selectedColorName}` : null,
    '',
    'Hello, I would like assistance regarding sizing, fabric details, or availability for this piece.',
  ].filter((line): line is string => line !== null);

  return buildWhatsAppLink(lines.join('\n'));
}
