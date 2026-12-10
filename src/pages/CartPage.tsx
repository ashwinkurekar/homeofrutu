import { useState } from 'react';
import {
  ArrowRight,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useCart } from '@/src/context/CartContext';
import {
  buildCartOrderWhatsAppMessage,
  buildCartOrderWhatsAppUrl,
  buildShareCartWhatsAppUrl,
} from '@/src/services/whatsappService';
import { CustomerOrderDetails } from '@/src/types/store';

function triggerExternalLink(url: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export function CartPage() {
  const { products } = useCatalog();
  const {
    items,
    itemCount,
    subtotal,
    estimatedShipping,
    estimatedTotal,
    updateQuantity,
    updateVariant,
    removeFromCart,
    clearCart,
  } = useCart();

  const [customer, setCustomer] = useState<CustomerOrderDetails>({
    customerName: '',
    mobileNumber: '',
    deliveryAddress: '',
    city: '',
    state: '',
    pinCode: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [preparedOrderUrl, setPreparedOrderUrl] = useState('');
  const [preparedOrderText, setPreparedOrderText] = useState('');
  const [copiedOrder, setCopiedOrder] = useState(false);

  const validateCustomerForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!customer.customerName.trim()) {
      errors.customerName = 'Customer name is required.';
    }
    const digitsOnlyMobile = customer.mobileNumber.replace(/\D/g, '');
    if (digitsOnlyMobile.length < 10) {
      errors.mobileNumber = 'Please enter a valid 10-digit mobile number.';
    }
    if (!customer.deliveryAddress.trim()) {
      errors.deliveryAddress = 'Delivery street address is required.';
    }
    if (!customer.city.trim()) {
      errors.city = 'City is required.';
    }
    if (!customer.state.trim()) {
      errors.state = 'State is required.';
    }
    if (!/^\d{6}$/.test(customer.pinCode.trim())) {
      errors.pinCode = 'Please enter a valid 6-digit PIN code.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOrderViaWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!validateCustomerForm()) return;

    const message = buildCartOrderWhatsAppMessage({
      customer,
      items,
      subtotal,
      shipping: estimatedShipping,
      total: estimatedTotal,
    });
    const url = buildCartOrderWhatsAppUrl({
      customer,
      items,
      subtotal,
      shipping: estimatedShipping,
      total: estimatedTotal,
    });

    setPreparedOrderText(message);
    setPreparedOrderUrl(url);
    triggerExternalLink(url);
  };

  const handleShareCartOnWhatsApp = () => {
    if (items.length === 0) return;
    const shareUrl = buildShareCartWhatsAppUrl({
      items,
      subtotal,
      shipping: estimatedShipping,
      total: estimatedTotal,
    });
    triggerExternalLink(shareUrl);
  };

  const handleCopyOrderSummary = async () => {
    if (!preparedOrderText) return;
    try {
      await navigator.clipboard.writeText(preparedOrderText);
      setCopiedOrder(true);
      window.setTimeout(() => setCopiedOrder(false), 2000);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  return (
    <div className="bg-white">
      <PageMeta
        title={`Shopping Cart — ${siteConfig.brandName}`}
        description={`Review your ${siteConfig.brandName} shopping bag and complete your order request via WhatsApp.`}
      />

      <section className="bg-[#FAF8F5] border-b border-[#E6E0D8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            {siteConfig.brandName} · Checkout via WhatsApp
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141210] mt-1.5">
            Shopping Cart <span className="text-[#6E6259] text-2xl sm:text-3xl tabular-nums">({itemCount})</span>
          </h1>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {items.length === 0 ? (
          <div className="max-w-lg mx-auto py-16 px-8 bg-[#FAF8F5] border border-[#E6E0D8] text-center">
            <div className="w-16 h-16 bg-white border border-[#E6E0D8] mx-auto flex items-center justify-center mb-5">
              <ShoppingBag className="w-6 h-6 text-[#6E6259]" />
            </div>
            <h2 className="font-editorial text-3xl font-medium text-[#141210]">
              Your shopping cart is empty
            </h2>
            <p className="text-sm text-[#5C4D44] mt-3">
              Browse our kurtis, linen co-ord sets, and everyday silhouettes to build your bag.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Cart Items */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E0D8]">
                <p className="text-sm font-medium text-[#141210]">
                  Cart Items ({itemCount})
                </p>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handleShareCartOnWhatsApp}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#231917] hover:text-[#8C5A3C]"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>SHARE CART ON WHATSAPP</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs text-[#6E6259] hover:text-[#141210] underline underline-offset-4"
                  >
                    Clear Cart
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#E6E0D8]">
                {items.map((item) => {
                  const catalogProduct = products.find((p) => p.id === item.productId);
                  const availableSizes = catalogProduct?.sizes ?? [item.selectedSize];
                  const availableColors = catalogProduct?.colors ?? [item.selectedColor];

                  return (
                    <div key={item.cartItemId} className="py-6 flex flex-col sm:flex-row gap-5">
                      <Link
                        to={`/product/${item.slug}`}
                        className="w-28 aspect-[3/4] shrink-0 bg-[#F5F1EB] overflow-hidden"
                      >
                        <ProductVisual
                          name={item.name}
                          primaryImage={item.primaryImage}
                          silhouette={item.silhouette}
                          patternType={item.patternType}
                          accentHex={item.selectedColor.hex || item.accentHex}
                        />
                      </Link>

                      <div className="flex-1 flex flex-col justify-between gap-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6E6259]">
                              {item.categoryLabel} · {item.sku}
                            </p>
                            <Link
                              to={`/product/${item.slug}`}
                              className="text-base font-medium text-[#141210] hover:underline mt-0.5 block"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-[#6E6259] mt-1 tabular-nums">
                              Unit Price: {formatINR(item.price)}
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="text-base font-semibold tabular-nums text-[#141210]">
                              {formatINR(item.price * item.quantity)}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartItemId)}
                              aria-label={`Remove ${item.name} from cart`}
                              className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#8E837A] hover:text-[#141210]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        {/* Inline Size, Colour & Quantity Controls */}
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                          <div className="flex items-center gap-2">
                            <label className="text-xs text-[#6E6259]">Size</label>
                            <select
                              value={item.selectedSize}
                              onChange={(e) =>
                                updateVariant(
                                  item.cartItemId,
                                  e.target.value,
                                  item.selectedColor
                                )
                              }
                              className="px-2.5 py-1.5 border border-[#E6E0D8] text-xs bg-white text-[#141210]"
                            >
                              {availableSizes.map((sz) => (
                                <option key={sz} value={sz}>
                                  {sz}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="text-xs text-[#6E6259]">Colour</label>
                            <select
                              value={item.selectedColor.name}
                              onChange={(e) => {
                                const chosen =
                                  availableColors.find((c) => c.name === e.target.value) ??
                                  item.selectedColor;
                                updateVariant(item.cartItemId, item.selectedSize, chosen);
                              }}
                              className="px-2.5 py-1.5 border border-[#E6E0D8] text-xs bg-white text-[#141210]"
                            >
                              {availableColors.map((col) => (
                                <option key={col.name} value={col.name}>
                                  {col.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="inline-flex items-center border border-[#E6E0D8] ml-auto sm:ml-0">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.cartItemId, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#FAF8F5]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-9 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.cartItemId, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#FAF8F5]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#231917] underline underline-offset-4"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right: Totals + WhatsApp Delivery Form */}
            <div className="lg:col-span-5 bg-[#FAF8F5] border border-[#E6E0D8] p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-[#141210]">
                  Order Summary &amp; WhatsApp Checkout
                </h2>
                <p className="text-xs text-[#6E6259] mt-1">
                  Enter delivery details below to send your complete order request to{' '}
                  {siteConfig.whatsapp.displayNumber}.
                </p>
              </div>

              <div className="space-y-2.5 text-sm pb-5 border-b border-[#E6E0D8]">
                <div className="flex justify-between text-[#5C4D44]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-[#141210]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#5C4D44]">
                  <span>Estimated Shipping</span>
                  <span className="tabular-nums">
                    {estimatedShipping === 0
                      ? 'FREE (₹0)'
                      : formatINR(estimatedShipping)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#E6E0D8] text-base font-semibold text-[#141210]">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
                </div>
              </div>

              <form onSubmit={handleOrderViaWhatsApp} noValidate className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#231917] mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={customer.customerName}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, customerName: e.target.value }))
                    }
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
                  />
                  {formErrors.customerName && (
                    <p className="text-xs text-[#7D2E18] mt-1">{formErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#231917] mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    value={customer.mobileNumber}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, mobileNumber: e.target.value }))
                    }
                    placeholder="10-digit WhatsApp mobile number"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
                  />
                  {formErrors.mobileNumber && (
                    <p className="text-xs text-[#7D2E18] mt-1">{formErrors.mobileNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#231917] mb-1">
                    Delivery Address *
                  </label>
                  <textarea
                    rows={2}
                    value={customer.deliveryAddress}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, deliveryAddress: e.target.value }))
                    }
                    placeholder="Flat / House No., Building, Street, Landmark"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
                  />
                  {formErrors.deliveryAddress && (
                    <p className="text-xs text-[#7D2E18] mt-1">
                      {formErrors.deliveryAddress}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#231917] mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={customer.city}
                      onChange={(e) =>
                        setCustomer((c) => ({ ...c, city: e.target.value }))
                      }
                      placeholder="City"
                      className="w-full px-3 py-2.5 bg-white border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
                    />
                    {formErrors.city && (
                      <p className="text-xs text-[#7D2E18] mt-1">{formErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#231917] mb-1">
                      State *
                    </label>
                    <input
                      type="text"
                      value={customer.state}
                      onChange={(e) =>
                        setCustomer((c) => ({ ...c, state: e.target.value }))
                      }
                      placeholder="State"
                      className="w-full px-3 py-2.5 bg-white border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
                    />
                    {formErrors.state && (
                      <p className="text-xs text-[#7D2E18] mt-1">{formErrors.state}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#231917] mb-1">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={customer.pinCode}
                      onChange={(e) =>
                        setCustomer((c) => ({ ...c, pinCode: e.target.value }))
                      }
                      placeholder="6-digit PIN"
                      className="w-full px-3 py-2.5 bg-white border border-[#E6E0D8] focus:border-[#231917] text-sm tabular-nums focus:outline-none"
                    />
                    {formErrors.pinCode && (
                      <p className="text-xs text-[#7D2E18] mt-1">{formErrors.pinCode}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#231917] mb-1">
                    Delivery / Sizing Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={customer.notes}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, notes: e.target.value }))
                    }
                    placeholder="Any sleeve length or delivery timing preference"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
                  />
                </div>

                <div className="pt-2 space-y-2.5">
                  <button
                    type="submit"
                    className="w-full py-4 px-6 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors inline-flex items-center justify-center gap-2.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>ORDER VIA WHATSAPP</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareCartOnWhatsApp}
                    className="w-full py-3.5 px-6 bg-white border border-[#231917] text-[#141210] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#F3EFEA] transition-colors inline-flex items-center justify-center gap-2.5"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>SHARE CART ON WHATSAPP</span>
                  </button>
                </div>
              </form>

              {preparedOrderUrl && (
                <div className="p-4 bg-white border border-[#231917] space-y-3 text-xs text-[#3B302B]">
                  <p className="font-semibold text-[#141210]">
                    Order Summary Prepared — Send in WhatsApp to Proceed
                  </p>
                  <p>
                    Opening WhatsApp does not confirm an order automatically. Please tap <strong>Send</strong> inside your WhatsApp chat with{' '}
                    <strong>{siteConfig.whatsapp.displayNumber}</strong>; {siteConfig.brandName} will verify availability and confirm your order.
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={preparedOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-[#231917] text-white font-medium"
                    >
                      Open WhatsApp Chat
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyOrderSummary}
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#E6E0D8] text-[#141210] font-medium"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedOrder ? 'Copied!' : 'Copy Order Text'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
