import {
  ArrowRight,
  Lock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useCart } from '@/src/context/CartContext';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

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

  const remainingForFreeShipping = Math.max(
    0,
    siteConfig.shipping.freeShippingThreshold - subtotal
  );

  return (
    <div className="bg-white">
      <PageMeta
        title={`Shopping Cart — ${siteConfig.brandName}`}
        description={`Review your ${siteConfig.brandName} shopping bag and proceed to secure website checkout.`}
      />

      <section className="bg-[#FAF8F5] border-b border-[#E6E0D8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            {siteConfig.brandName} · Shopping Bag
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141210] mt-1.5">
            Shopping Cart{' '}
            <span className="text-[#6E6259] text-2xl sm:text-3xl tabular-nums">
              ({itemCount})
            </span>
          </h1>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {items.length === 0 ? (
          <div className="max-w-lg mx-auto py-14 sm:py-16 px-6 sm:px-8 bg-[#FAF8F5] border border-[#E6E0D8] text-center">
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
              className="mt-7 inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
            {/* Left: Cart Items */}
            <div className="lg:col-span-8 space-y-6 min-w-0">
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E0D8]">
                <p className="text-sm font-medium text-[#141210]">
                  Cart Items ({itemCount})
                </p>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-[#6E6259] hover:text-[#141210] underline underline-offset-4 py-1"
                >
                  Clear Cart
                </button>
              </div>

              <div className="divide-y divide-[#E6E0D8]">
                {items.map((item) => {
                  const catalogProduct = products.find((p) => p.id === item.productId);
                  const availableSizes = catalogProduct?.sizes ?? [item.selectedSize];
                  const availableColors = catalogProduct?.colors ?? [item.selectedColor];

                  return (
                    <div key={item.cartItemId} className="py-5 sm:py-6 flex gap-3.5 sm:gap-5">
                      <Link
                        to={`/product/${item.slug}`}
                        className="w-20 min-[400px]:w-24 sm:w-28 aspect-[3/4] shrink-0 bg-[#F5F1EB] overflow-hidden self-start"
                      >
                        <ProductVisual
                          name={item.name}
                          primaryImage={item.primaryImage}
                          silhouette={item.silhouette}
                          patternType={item.patternType}
                          accentHex={item.selectedColor.hex || item.accentHex}
                        />
                      </Link>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-3 sm:gap-4">
                        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                          <div className="min-w-0">
                            <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#6E6259] truncate">
                              {item.categoryLabel} · {item.sku}
                            </p>
                            <Link
                              to={`/product/${item.slug}`}
                              className="text-sm sm:text-base font-medium text-[#141210] hover:underline mt-0.5 block leading-snug"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-[#6E6259] mt-1 tabular-nums">
                              Unit Price: {formatINR(item.price)}
                            </p>
                          </div>

                          <div className="sm:text-right shrink-0">
                            <p className="text-sm sm:text-base font-semibold tabular-nums text-[#141210]">
                              {formatINR(item.price * item.quantity)}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartItemId)}
                              aria-label={`Remove ${item.name} from cart`}
                              className="mt-1 inline-flex items-center gap-1 text-xs text-[#8E837A] hover:text-[#141210] py-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>

                        {/* Inline Size, Colour & Quantity Controls */}
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
                          <div className="flex items-center gap-1.5 sm:gap-2">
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
                              className="px-2 sm:px-2.5 py-1.5 min-h-[36px] border border-[#E6E0D8] text-xs bg-white text-[#141210]"
                            >
                              {availableSizes.map((sz) => (
                                <option key={sz} value={sz}>
                                  {sz}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <label className="text-xs text-[#6E6259]">Colour</label>
                            <select
                              value={item.selectedColor.name}
                              onChange={(e) => {
                                const chosen =
                                  availableColors.find((c) => c.name === e.target.value) ??
                                  item.selectedColor;
                                updateVariant(item.cartItemId, item.selectedSize, chosen);
                              }}
                              className="px-2 sm:px-2.5 py-1.5 min-h-[36px] max-w-[140px] sm:max-w-none border border-[#E6E0D8] text-xs bg-white text-[#141210]"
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
                              className="w-9 h-9 flex items-center justify-center hover:bg-[#FAF8F5]"
                            >
                              <Minus className="w-3.5 h-3.5" />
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
                              className="w-9 h-9 flex items-center justify-center hover:bg-[#FAF8F5]"
                            >
                              <Plus className="w-3.5 h-3.5" />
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

            {/* Right: Order Summary & Website Checkout CTA */}
            <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#E6E0D8] p-5 sm:p-8 space-y-6 lg:sticky lg:top-24 min-w-0">
              <div>
                <h2 className="font-editorial text-2xl font-medium text-[#141210]">
                  Order Summary
                </h2>
                <p className="text-xs text-[#6E6259] mt-1">
                  {remainingForFreeShipping === 0
                    ? 'Your bag qualifies for complimentary standard shipping.'
                    : `Add ${formatINR(remainingForFreeShipping)} more for complimentary shipping.`}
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

              <div className="space-y-3">
                <Link
                  to="/checkout"
                  className="w-full min-h-[48px] py-3.5 sm:py-4 px-5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors inline-flex items-center justify-center gap-2 text-center"
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Proceed to Checkout</span>
                </Link>

                <Link
                  to="/shop"
                  className="w-full min-h-[42px] py-3 px-5 bg-white border border-[#E6E0D8] hover:border-[#231917] text-[#141210] text-xs font-medium flex items-center justify-center transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>

              <div className="pt-4 border-t border-[#E6E0D8] text-xs text-[#5C4D44] space-y-2">
                <p>Need help with sizing or fit before paying online?</p>
                <a
                  href={buildSupportWhatsAppUrl(
                    'Hello HOUSE OF RUTU support, I have a sizing or fabric question about items in my cart.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#231917] font-medium underline underline-offset-4"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Ask Customer Support on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
