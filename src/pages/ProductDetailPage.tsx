import { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductCard } from '@/src/components/ProductCard';
import { ProductVisual, ProductVisualMode } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';
import { getProductBySlug, getRelatedProducts } from '@/src/data/products';
import { buildBuyNowWhatsAppMessage, buildBuyNowWhatsAppUrl } from '@/src/services/whatsappService';
import { ProductColorOption } from '@/src/types/store';

function triggerExternalLink(url: string) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

const GALLERY_VIEWS: Array<{ mode: ProductVisualMode; label: string }> = [
  { mode: 'primary', label: 'Primary View' },
  { mode: 'detail', label: 'Silhouette & Detail' },
  { mode: 'fabric', label: 'Textile & Shade' },
];

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products } = useCatalog();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const product = slug ? getProductBySlug(products, slug) : undefined;

  const [activeView, setActiveView] = useState<ProductVisualMode>('primary');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<ProductColorOption | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [validationError, setValidationError] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [whatsAppPreparedUrl, setWhatsAppPreparedUrl] = useState<string>('');
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState<boolean>(false);

  useEffect(() => {
    setActiveView('primary');
    setSelectedSize('');
    setSelectedColor(null);
    setQuantity(1);
    setValidationError('');
    setAddedFeedback(false);
    setWhatsAppPreparedUrl('');
    setCopiedMessage(false);
  }, [slug]);

  if (!product) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <PageMeta title={`Product Not Found — ${siteConfig.brandName}`} />
        <h1 className="font-editorial text-4xl text-[#141210]">Piece Not Found</h1>
        <p className="text-sm text-[#6E6259] mt-3">
          The silhouette you are looking for may have moved or been archived.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-block px-7 py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em]"
        >
          Explore Shop All
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const related = getRelatedProducts(products, product, 4);

  const validateSelections = (): boolean => {
    if (!selectedSize && !selectedColor) {
      setValidationError('Please select both a size and a colour before continuing.');
      return false;
    }
    if (!selectedSize) {
      setValidationError('Please select a size before continuing.');
      return false;
    }
    if (!selectedColor) {
      setValidationError('Please select a colour shade before continuing.');
      return false;
    }
    setValidationError('');
    return true;
  };

  const handleAddToCart = () => {
    if (!validateSelections() || !selectedColor) return;
    addToCart(product, selectedSize, selectedColor, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2200);
  };

  const handleBuyNowWhatsApp = () => {
    if (!validateSelections() || !selectedColor) return;
    const url = buildBuyNowWhatsAppUrl({
      product,
      selectedSize,
      selectedColor,
      quantity,
    });
    setWhatsAppPreparedUrl(url);
    triggerExternalLink(url);
  };

  const handleCopyBuyNowMessage = async () => {
    if (!selectedSize || !selectedColor) return;
    const text = buildBuyNowWhatsAppMessage({
      product,
      selectedSize,
      selectedColor,
      quantity,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2000);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  return (
    <div className="bg-white">
      <PageMeta
        title={`${product.name} — ${siteConfig.brandName}`}
        description={product.description}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 text-xs text-[#6E6259] flex flex-wrap items-center gap-2"
      >
        <Link to="/" className="hover:text-[#141210]">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/category/${product.category}`} className="hover:text-[#141210]">
          {product.categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#141210] font-medium">{product.name}</span>
      </nav>

      {/* Main Product Module */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Gallery with Thumbnails */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-[88px_1fr] gap-4">
            <div className="order-2 sm:order-1 grid grid-cols-3 sm:grid-cols-1 gap-3">
              {GALLERY_VIEWS.map((view) => (
                <button
                  key={view.mode}
                  type="button"
                  onClick={() => setActiveView(view.mode)}
                  aria-label={`View ${view.label}`}
                  className={`aspect-[3/4] overflow-hidden border transition-colors ${
                    activeView === view.mode
                      ? 'border-[#231917] ring-1 ring-[#231917]'
                      : 'border-[#E6E0D8] hover:border-[#8E837A]'
                  }`}
                >
                  <ProductVisual
                    name={product.name}
                    primaryImage={product.primaryImage}
                    imageFocalPosition={product.imageFocalPosition}
                    silhouette={product.silhouette}
                    patternType={product.patternType}
                    accentHex={selectedColor?.hex ?? product.accentHex}
                    fabricLabel={product.fabric}
                    colorName={selectedColor?.name ?? product.colors[0]?.name}
                    mode={view.mode}
                  />
                </button>
              ))}
            </div>

            <div className="order-1 sm:order-2 aspect-[3/4] w-full overflow-hidden bg-[#F5F1EB] border border-[#E6E0D8]">
              <ProductVisual
                name={product.name}
                primaryImage={product.primaryImage}
                imageFocalPosition={product.imageFocalPosition}
                silhouette={product.silhouette}
                patternType={product.patternType}
                accentHex={selectedColor?.hex ?? product.accentHex}
                fabricLabel={product.fabric}
                colorName={selectedColor?.name ?? product.colors[0]?.name}
                mode={activeView}
              />
            </div>
          </div>

          {/* Right: Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6259]">
                <span className="uppercase tracking-[0.14em]">{product.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">SKU: {product.sku}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    product.stockStatus === 'In Stock'
                      ? 'text-[#3C6E47] font-medium'
                      : 'text-[#8C5A3C] font-medium'
                  }
                >
                  {product.stockStatus} ({product.stockCount} available)
                </span>
              </div>

              <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#141210] mt-2">
                {product.name}
              </h1>

              {/* Sample Rating */}
              <div className="flex items-center gap-2 mt-2.5 text-xs text-[#5C4D44]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#141210]">
                  <Star className="w-3.5 h-3.5 fill-[#231917] text-[#231917]" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} sample reviews — demo data)</span>
              </div>

              {/* Price */}
              <div className="mt-4 flex items-baseline gap-3 tabular-nums">
                <span className="text-2xl font-semibold text-[#141210]">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <>
                    <span className="text-base text-[#8E837A] line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    {product.discountPercent && (
                      <span className="text-sm font-medium text-[#8C5A3C]">
                        Save {product.discountPercent}%
                      </span>
                    )}
                  </>
                )}
              </div>
              <p className="text-[11px] text-[#6E6259] mt-1">
                Inclusive of all taxes · Complimentary shipping over{' '}
                {formatINR(siteConfig.shipping.freeShippingThreshold)}
              </p>
            </div>

            <p className="text-sm text-[#3B302B] leading-relaxed border-t border-[#E6E0D8] pt-5">
              {product.description}
            </p>

            {/* Colour Selector */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#231917]">
                  Select Colour:{' '}
                  <span className="font-normal normal-case tracking-normal text-[#5C4D44]">
                    {selectedColor ? selectedColor.name : 'Choose a shade'}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((col) => {
                  const active = selectedColor?.name === col.name;
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(col);
                        setValidationError('');
                      }}
                      className={`inline-flex items-center gap-2.5 px-3.5 py-2 border text-xs transition-colors ${
                        active
                          ? 'border-[#231917] bg-[#FAF8F5] font-semibold text-[#141210]'
                          : 'border-[#E6E0D8] text-[#5C4D44] hover:border-[#231917]'
                      }`}
                    >
                      <span
                        className="w-4 h-4 border border-[#C5BBB0]"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector + Size Guide */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#231917]">
                  Select Size:{' '}
                  <span className="font-normal normal-case tracking-normal text-[#5C4D44]">
                    {selectedSize || 'Choose a size'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#231917] underline underline-offset-4 hover:text-[#8C5A3C]"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationError('');
                      }}
                      className={`min-w-[48px] px-4 py-2.5 border text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#231917] bg-[#231917] text-white'
                          : 'border-[#E6E0D8] text-[#141210] hover:border-[#231917]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#231917]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#E6E0D8]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-[#FAF8F5]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center hover:bg-[#FAF8F5]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Validation Message */}
            {validationError && (
              <div
                role="alert"
                className="p-3.5 bg-[#FDF3EF] border border-[#E3B4A4] text-xs font-medium text-[#7D2E18]"
              >
                {validationError}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-4 px-6 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
                  className={`px-4 border flex items-center justify-center gap-2 text-xs font-medium transition-colors ${
                    wishlisted
                      ? 'border-[#231917] bg-[#FAF8F5] text-[#231917]'
                      : 'border-[#E6E0D8] text-[#141210] hover:border-[#231917]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#231917]' : ''}`} />
                  <span className="hidden sm:inline">
                    {wishlisted ? 'Wishlisted' : 'Wishlist'}
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNowWhatsApp}
                className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 border border-[#231917] bg-[#FAF8F5] hover:bg-[#F3EFEA] text-[#141210] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Buy Now through WhatsApp ({siteConfig.whatsapp.displayNumber})</span>
              </button>
            </div>

            {/* Honest WhatsApp Confirmation Handoff Notice */}
            {whatsAppPreparedUrl && (
              <div className="p-4 bg-[#FAF8F5] border border-[#231917] space-y-2.5 text-xs text-[#3B302B]">
                <p className="font-semibold text-[#141210]">
                  WhatsApp Order Message Ready — Not Confirmed Yet
                </p>
                <p>
                  Please send the pre-filled message in WhatsApp to{' '}
                  <strong>{siteConfig.whatsapp.displayNumber}</strong>. Your order is only confirmed once our studio replies to verify stock availability and details.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={whatsAppPreparedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#231917] text-white font-medium"
                  >
                    Open WhatsApp Again
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyBuyNowMessage}
                    className="px-4 py-2 border border-[#E6E0D8] bg-white font-medium text-[#141210]"
                  >
                    {copiedMessage ? 'Copied Message' : 'Copy Order Message'}
                  </button>
                </div>
              </div>
            )}

            {/* Fabric & Care */}
            <div className="pt-5 border-t border-[#E6E0D8] space-y-3 text-xs text-[#5C4D44]">
              <div>
                <span className="font-semibold text-[#141210]">Fabric &amp; Composition: </span>
                <span>{product.fabric}</span>
              </div>
              <div>
                <span className="font-semibold text-[#141210]">Garment Care: </span>
                <span>{product.careInstructions}</span>
              </div>
              <div>
                <span className="font-semibold text-[#141210]">Dispatch: </span>
                <span>Ships within {siteConfig.shipping.estimatedDispatchDays}.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="bg-[#FAF8F5] border-t border-[#E6E0D8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
                Pair With
              </p>
              <h2 className="font-editorial text-3xl font-medium text-[#141210] mt-1">
                You May Also Like
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#231917] underline underline-offset-4"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Quick Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white max-w-xl w-full p-6 sm:p-8 border border-[#E6E0D8] shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E0D8]">
              <h2 className="font-editorial text-2xl font-medium text-[#141210]">
                {siteConfig.brandName} — Size Guide (Inches)
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="p-1.5 text-[#5C4D44] hover:text-[#141210]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E0D8] text-[#6E6259] uppercase tracking-wider">
                    <th className="py-2.5 pr-4">Size</th>
                    <th className="py-2.5 pr-4">Bust</th>
                    <th className="py-2.5 pr-4">Waist</th>
                    <th className="py-2.5 pr-4">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EBE4] text-[#141210]">
                  {[
                    ['XS', '32"', '26"', '35"'],
                    ['S', '34"', '28"', '37"'],
                    ['M', '36"', '30"', '39"'],
                    ['L', '38"', '32"', '41"'],
                    ['XL', '40"', '34"', '43"'],
                    ['XXL', '42"', '36"', '45"'],
                  ].map(([sz, b, w, h]) => (
                    <tr key={sz}>
                      <td className="py-2.5 pr-4 font-semibold">{sz}</td>
                      <td className="py-2.5 pr-4">{b}</td>
                      <td className="py-2.5 pr-4">{w}</td>
                      <td className="py-2.5 pr-4">{h}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex justify-between items-center text-xs text-[#6E6259]">
              <Link to="/size-guide" className="underline text-[#231917]">
                Open Full Size &amp; Measuring Guide
              </Link>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="px-4 py-2 bg-[#231917] text-white font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
