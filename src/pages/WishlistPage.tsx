import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';

export function WishlistPage() {
  const { products } = useCatalog();
  const { wishlistIds, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-white">
      <PageMeta
        title={`Wishlist — ${siteConfig.brandName}`}
        description={`View your saved favourites from ${siteConfig.brandName}.`}
      />

      <section className="bg-[#FAF8F5] border-b border-[#E6E0D8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
              {siteConfig.brandName} · Saved Collection
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141210] mt-1.5">
              Your Wishlist <span className="text-[#6E6259] text-2xl sm:text-3xl tabular-nums">({savedProducts.length})</span>
            </h1>
          </div>
          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className="text-xs text-[#6E6259] hover:text-[#141210] underline underline-offset-4 self-start sm:self-auto"
            >
              Clear Wishlist
            </button>
          )}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {savedProducts.length === 0 ? (
          <div className="max-w-lg mx-auto py-16 px-8 bg-[#FAF8F5] border border-[#E6E0D8] text-center">
            <div className="w-16 h-16 bg-white border border-[#E6E0D8] mx-auto flex items-center justify-center mb-5">
              <Heart className="w-6 h-6 text-[#6E6259]" />
            </div>
            <h2 className="font-editorial text-3xl font-medium text-[#141210]">
              No pieces saved yet
            </h2>
            <p className="text-sm text-[#5C4D44] mt-3">
              Tap the heart icon on any silhouette to keep your favourites here across visits.
            </p>
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
            >
              <span>Explore Shop All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {savedProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col border border-[#E6E0D8] bg-white"
              >
                <Link
                  to={`/product/${product.slug}`}
                  className="aspect-[3/4] w-full overflow-hidden bg-[#F5F1EB] block"
                >
                  <ProductVisual
                    name={product.name}
                    primaryImage={product.primaryImage}
                    imageFocalPosition={product.imageFocalPosition}
                    silhouette={product.silhouette}
                    patternType={product.patternType}
                    accentHex={product.accentHex}
                  />
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E6259]">
                      {product.categoryLabel}
                    </p>
                    <Link
                      to={`/product/${product.slug}`}
                      className="text-sm font-medium text-[#141210] hover:underline mt-0.5 block"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm font-semibold tabular-nums text-[#141210] mt-1">
                      {formatINR(product.price)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        addToCart(
                          product,
                          product.sizes[0] ?? 'M',
                          product.colors[0],
                          1
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#231917] text-white text-xs font-medium hover:bg-[#3A2B27] transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="p-2.5 border border-[#E6E0D8] text-[#5C4D44] hover:text-[#141210] hover:border-[#231917]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
