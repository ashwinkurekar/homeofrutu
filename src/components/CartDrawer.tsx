import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCart } from '@/src/context/CartContext';

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    estimatedShipping,
    estimatedTotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (!isDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    siteConfig.shipping.freeShippingThreshold - subtotal
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside
        aria-label="Shopping cart drawer"
        className="relative w-[92vw] sm:w-full max-w-[440px] bg-white h-full flex flex-col justify-between shadow-2xl z-10"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#E6E0D8] flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShoppingBag className="w-4 h-4 text-[#231917] shrink-0" />
            <h2 className="text-base font-medium text-[#141210] font-sans truncate">
              Your Shopping Bag{' '}
              <span className="text-[#6E6259] tabular-nums">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="w-10 h-10 flex items-center justify-center text-[#5C4D44] hover:text-[#141210] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="px-4 sm:px-6 py-2.5 bg-[#FAF8F5] border-b border-[#E6E0D8] text-xs text-[#5C4D44]">
            {remainingForFreeShipping === 0 ? (
              <span className="font-medium text-[#231917]">
                Your order qualifies for complimentary standard shipping across India.
              </span>
            ) : (
              <span>
                Add{' '}
                <strong className="text-[#141210] tabular-nums">
                  {formatINR(remainingForFreeShipping)}
                </strong>{' '}
                more for complimentary shipping (orders{' '}
                {formatINR(siteConfig.shipping.freeShippingThreshold)}+).
              </span>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 bg-[#F5F1EB] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#6E6259]" />
              </div>
              <p className="font-editorial text-2xl text-[#141210]">Your bag is empty</p>
              <p className="text-sm text-[#6E6259] mt-2 max-w-[260px]">
                Explore our new arrivals in kurtis, dresses, and stonewashed linen sets.
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#231917] text-white text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex gap-4 pb-5 border-b border-[#F0EBE4] last:border-b-0"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeDrawer}
                  className="w-20 aspect-[3/4] shrink-0 bg-[#F5F1EB] overflow-hidden"
                >
                  <ProductVisual
                    name={item.name}
                    primaryImage={item.primaryImage}
                    silhouette={item.silhouette}
                    patternType={item.patternType}
                    accentHex={item.accentHex}
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-medium text-[#141210] hover:underline truncate"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#8E837A] hover:text-[#141210] p-2 -mr-1 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#6E6259] mt-0.5">
                      Size: {item.selectedSize} · Colour: {item.selectedColor.name}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 gap-2">
                    <div className="inline-flex items-center border border-[#E6E0D8]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#231917] hover:bg-[#FAF8F5]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-9 h-9 flex items-center justify-center text-[#231917] hover:bg-[#FAF8F5]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold tabular-nums text-[#141210]">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 sm:p-6 border-t border-[#E6E0D8] bg-[#FAF8F5] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C4D44]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#141210]">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#5C4D44]">
                <span>Estimated Shipping</span>
                <span className="tabular-nums">
                  {estimatedShipping === 0 ? 'Complimentary' : formatINR(estimatedShipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E6E0D8] text-base font-semibold text-[#141210]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatINR(estimatedTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="w-full py-3.5 bg-[#231917] text-white text-center text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="w-full py-2.5 bg-white border border-[#E6E0D8] hover:border-[#231917] text-[#141210] text-center text-xs font-medium transition-colors"
              >
                View Full Shopping Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
