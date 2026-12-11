/**
 * CENTRAL BRAND & STOREFRONT CONFIGURATION
 * Update brand identity, WhatsApp customer support number, contact email,
 * shipping thresholds, and studio address in this single file.
 */
export const siteConfig = {
  brandName: 'HOUSE OF RUTU',
  brandShortName: 'HR',
  tagline: 'Your Style, Your Story.',
  productionUrl: 'https://house-of-rutu.vercel.app',
  description:
    'HOUSE OF RUTU is a contemporary minimalist fashion house crafting breathable kurtis, tailored dresses, linen co-ord sets, and everyday essentials.',
  currency: {
    code: 'INR',
    symbol: '₹',
  },
  whatsapp: {
    countryCode: '91',
    numberLocal: '7028532178',
    numberInternational: '917028532178',
    displayNumber: '+91 7028532178',
    baseUrl: 'https://wa.me/917028532178',
    defaultGreeting:
      'Hello HOUSE OF RUTU support team, I have a question about sizing, fabric, or an existing website order.',
  },
  contact: {
    supportEmail: 'support@houseofrutu.example',
    pressEmail: 'atelier@houseofrutu.example',
    phoneDisplay: '+91 7028532178',
    businessHours: 'Monday to Saturday, 10:30 AM – 6:30 PM IST',
    responseWindow: 'Replies within 24–48 business hours',
    studioAddressLine1: 'Atelier 14, Kala Ghoda Lane (Sample Address — Update Before Launch)',
    studioAddressLine2: 'Fort, Mumbai, Maharashtra 400001, India',
  },
  shipping: {
    freeShippingThreshold: 2499,
    standardShippingFee: 149,
    estimatedDispatchDays: '2–4 business days',
    estimatedDeliveryDays: '4–7 business days across India',
  },
  social: {
    instagramLabel: '@houseofrutu',
  },
  copyrightText: '© 2026 HOUSE OF RUTU. All Rights Reserved.',
  legalNotice:
    'Sample storefront policy text — the store owner must review and finalize all legal, shipping, and privacy details prior to commercial launch.',
} as const;

export function formatINR(amount: number): string {
  return `${siteConfig.currency.symbol}${amount.toLocaleString('en-IN')}`;
}
