import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductVisual } from '@/src/components/ProductVisual';
import { formatINR } from '@/src/config/siteConfig';
import { useWishlist } from '@/src/context/WishlistContext';
import { Product } from '@/src/types/store';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F1EB]">
        <Link
          to={`/product/${product.slug}`}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#231917]"
          aria-label={`View ${product.name}`}
        >
          <ProductVisual
            name={product.name}
            primaryImage={product.primaryImage}
            imageFocalPosition={product.imageFocalPosition}
            silhouette={product.silhouette}
            patternType={product.patternType}
            accentHex={product.accentHex}
            fabricLabel={product.fabric}
            colorName={product.colors[0]?.name}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center bg-white/90 hover:bg-white text-[#231917] transition-colors border border-[#E6E0D8]"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              wishlisted ? 'fill-[#231917] text-[#231917]' : 'text-[#231917]'
            }`}
          />
        </button>

        {product.stockStatus === 'Low Stock' && (
          <div className="absolute bottom-3 left-3 bg-white/95 px-2.5 py-1 text-[11px] font-medium tracking-wide text-[#8C5A3C] border border-[#E6E0D8]">
            Low Stock
          </div>
        )}
      </div>

      <div className="pt-3.5 flex flex-col gap-1">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#6E6259]">
          <span>{product.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{product.colors.length} {product.colors.length === 1 ? 'Shade' : 'Shades'}</span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="text-[15px] font-medium text-[#141210] hover:text-[#6E6259] transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2.5 tabular-nums text-[14px]">
          <span className="font-semibold text-[#141210]">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <>
              <span className="text-[#8E837A] line-through text-[13px]">
                {formatINR(product.originalPrice)}
              </span>
              {product.discountPercent && (
                <span className="text-[#8C5A3C] text-[12px] font-medium">
                  {product.discountPercent}% off
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          {product.colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="w-3 h-3 border border-[#D4CCC1]"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
