import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { siteConfig, formatINR } from '@/src/config/siteConfig';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';
import { useCatalog } from '@/src/context/AdminDemoContext';
import { CATEGORY_IMAGES } from '@/src/data/products';
import { ProductVisual } from '@/src/components/ProductVisual';

const TOP_NAV_LINKS = [
  { label: 'New In', to: '/new-arrivals' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Kurtis', to: '/category/kurtis' },
  { label: 'Dresses', to: '/category/dresses' },
  { label: 'Sets', to: '/category/co-ord-sets' },
  { label: 'Tops', to: '/category/tops' },
  { label: 'Bottoms', to: '/category/bottoms' },
  { label: 'Accessories', to: '/category/accessories' },
];

const MEGA_MENU_COLUMNS = [
  {
    title: 'New In',
    to: '/new-arrivals',
    links: [
      { label: 'Latest Arrivals', to: '/new-arrivals' },
      { label: 'Most Wanted', to: '/best-sellers' },
      { label: 'Linen Studio Edit', to: '/shop?collection=linen' },
      { label: 'Festive Craft Edit', to: '/category/kurtis' },
      { label: 'Restocked Favourites', to: '/best-sellers' },
    ],
  },
  {
    title: 'Most Wanted',
    to: '/best-sellers',
    links: [
      { label: 'Best Sellers', to: '/best-sellers' },
      { label: 'Trending Silhouettes', to: '/shop?sort=popular' },
      { label: 'Everyday Staples', to: '/shop' },
      { label: 'Under ₹2,000', to: '/shop?maxPrice=2000' },
    ],
  },
  {
    title: 'Kurtis',
    to: '/category/kurtis',
    links: [
      { label: 'Floral Printed Kurtis', to: '/product/floral-printed-cotton-kurti' },
      { label: 'Anarkali Kurtis', to: '/product/elegant-anarkali-kurti' },
      { label: 'Everyday Straight Kurtis', to: '/product/everyday-straight-kurti' },
      { label: 'Embroidered Festive Kurtis', to: '/product/embroidered-festive-kurti' },
      { label: 'All Kurtis', to: '/category/kurtis' },
    ],
  },
  {
    title: 'Dresses',
    to: '/category/dresses',
    links: [
      { label: 'Black Maxi Dresses', to: '/product/elegant-black-maxi-dress' },
      { label: 'Floral Summer Dresses', to: '/product/floral-summer-dress' },
      { label: 'Casual Midi Dresses', to: '/product/casual-midi-dress' },
      { label: 'All Dresses', to: '/category/dresses' },
    ],
  },
  {
    title: 'Co-ord Sets',
    to: '/category/co-ord-sets',
    links: [
      { label: 'Minimal Beige Linen Sets', to: '/product/minimal-beige-co-ord-set' },
      { label: 'Printed Resort Sets', to: '/product/printed-co-ord-set' },
      { label: 'Tailored Vest Sets', to: '/product/tailored-espresso-vest-set' },
      { label: 'All Co-ord Sets', to: '/category/co-ord-sets' },
    ],
  },
  {
    title: 'Tops',
    to: '/category/tops',
    links: [
      { label: 'Classic White Tops', to: '/product/classic-white-top' },
      { label: 'Black Ribbed Tops', to: '/product/black-ribbed-top' },
      { label: 'Oversized Casual Shirts', to: '/product/oversized-casual-shirt' },
      { label: 'All Tops', to: '/category/tops' },
    ],
  },
  {
    title: 'Bottoms',
    to: '/category/bottoms',
    links: [
      { label: 'Wide Leg Trousers', to: '/product/wide-leg-trousers' },
      { label: 'Straight Fit Pants', to: '/product/straight-fit-pants' },
      { label: 'Cotton Palazzos', to: '/product/cotton-palazzo' },
      { label: 'All Bottoms', to: '/category/bottoms' },
    ],
  },
  {
    title: 'Accessories',
    to: '/category/accessories',
    links: [
      { label: 'Everyday Tote Bags', to: '/product/minimal-everyday-tote-bag' },
      { label: 'Handwoven Mul Scarves', to: '/product/handwoven-mul-botanical-scarf' },
      { label: 'All Accessories', to: '/category/accessories' },
    ],
  },
  {
    title: 'Collections',
    to: '/shop',
    links: [
      { label: 'Workwear Tailoring', to: '/category/bottoms' },
      { label: 'Summer Cotton Edit', to: '/category/dresses' },
      { label: 'Handloom Capsule', to: '/category/kurtis' },
      { label: 'Shop All', to: '/shop' },
    ],
  },
];

const MEGA_MENU_FEATURES = [
  {
    title: 'Hand-Block Cotton Kurtis',
    subtitle: 'Breathable 60s cambric & Chanderi edits',
    image: CATEGORY_IMAGES.kurtis,
    to: '/category/kurtis',
  },
  {
    title: 'Stonewashed Linen Co-ord Sets',
    subtitle: 'Two-piece tailoring for warm days',
    image: CATEGORY_IMAGES['co-ord-sets'],
    to: '/category/co-ord-sets',
  },
  {
    title: 'Architectural Dresses & Carryalls',
    subtitle: 'Effortless silhouettes & raw canvas totes',
    image: CATEGORY_IMAGES.dresses,
    to: '/category/dresses',
  },
];

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount, openDrawer } = useCart();
  const { wishlistCount } = useWishlist();
  const { products } = useCatalog();

  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const hoverTimeoutRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setIsMegaMenuOpen(false);
    setIsMobileDrawerOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMegaMenuOpen(false);
        setIsMobileDrawerOpen(false);
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isMobileDrawerOpen) return;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileDrawerOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [isMobileDrawerOpen]);

  const handleMenuMouseEnter = () => {
    if (hoverTimeoutRef.current) {
      window.clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (window.innerWidth >= 1024) {
      setIsMegaMenuOpen(true);
    }
  };

  const handleMenuMouseLeave = () => {
    if (window.innerWidth >= 1024) {
      hoverTimeoutRef.current = window.setTimeout(() => {
        setIsMegaMenuOpen(false);
      }, 180);
    }
  };

  const handleMenuButtonClick = () => {
    setIsSearchOpen(false);
    if (window.innerWidth < 1024) {
      setIsMobileDrawerOpen((prev) => !prev);
      setIsMegaMenuOpen(false);
    } else {
      setIsMegaMenuOpen((prev) => !prev);
    }
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const searchResults = trimmedQuery
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(trimmedQuery) ||
            p.categoryLabel.toLowerCase().includes(trimmedQuery) ||
            p.sku.toLowerCase().includes(trimmedQuery)
        )
        .slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate('/shop');
    } else {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
    setIsSearchOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E6E0D8]"
      onMouseLeave={handleMenuMouseLeave}
    >
      <div className="max-w-[1440px] mx-auto px-2.5 min-[375px]:px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Zone 1: Menu Trigger + Brand Wordmark */}
        <div className="flex items-center gap-1.5 min-[375px]:gap-2.5 sm:gap-3.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={handleMenuButtonClick}
            onMouseEnter={handleMenuMouseEnter}
            aria-expanded={isMegaMenuOpen || isMobileDrawerOpen}
            aria-label={isMegaMenuOpen || isMobileDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center gap-2 w-9 h-9 min-[400px]:w-auto min-[400px]:h-auto min-[400px]:px-3.5 min-[400px]:py-2 bg-[#231917] text-white text-xs font-medium tracking-wide rounded-full hover:bg-[#3A2B27] transition-colors whitespace-nowrap shrink-0"
          >
            {isMegaMenuOpen || isMobileDrawerOpen ? (
              <X className="w-4 h-4 min-[400px]:w-3.5 min-[400px]:h-3.5" />
            ) : (
              <Menu className="w-4 h-4 min-[400px]:w-3.5 min-[400px]:h-3.5" />
            )}
            <span className="hidden min-[400px]:inline">Menu</span>
          </button>

          <Link
            to="/"
            className="font-editorial text-[14px] min-[360px]:text-[16px] min-[400px]:text-lg sm:text-2xl font-semibold tracking-[0.03em] sm:tracking-[0.06em] text-[#231917] whitespace-nowrap shrink-0 uppercase"
          >
            {siteConfig.brandName}
          </Link>
        </div>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav
          aria-label="Primary categories"
          className="hidden xl:flex items-center gap-6 text-[13px] font-medium text-[#3B302B]"
        >
          {TOP_NAV_LINKS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'text-[#141210] border-[#231917]'
                    : 'border-transparent hover:text-[#141210] hover:border-[#C5BBB0]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Search, Wishlist, Account, Cart */}
        <div className="flex items-center gap-0.5 min-[375px]:gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen((prev) => !prev);
              setIsMegaMenuOpen(false);
              setIsMobileDrawerOpen(false);
            }}
            aria-label="Search products"
            className="w-8 h-10 min-[375px]:w-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#231917] hover:bg-[#F3EFEA] transition-colors"
          >
            <Search className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlistCount} saved items)`}
            className="relative w-8 h-10 min-[375px]:w-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#231917] hover:bg-[#F3EFEA] transition-colors"
          >
            <Heart className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-0.5 sm:right-1 min-w-[15px] h-4 px-1 bg-[#231917] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/account"
            aria-label="Customer account"
            className="w-8 h-10 min-[375px]:w-9 sm:w-10 sm:h-10 flex items-center justify-center text-[#231917] hover:bg-[#F3EFEA] transition-colors"
          >
            <User className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setIsMobileDrawerOpen(false);
              setIsMegaMenuOpen(false);
              setIsSearchOpen(false);
              openDrawer();
            }}
            aria-label={`Shopping cart with ${itemCount} items`}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 border border-[#E6E0D8] hover:border-[#231917] text-[#141210] text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Cart</span>
            <span className="text-[#E6E0D8] hidden sm:inline">|</span>
            <span className="tabular-nums font-semibold">{itemCount}</span>
          </button>
        </div>
      </div>

      {/* Desktop Full-Width Mega Menu */}
      {isMegaMenuOpen && (
        <div
          onMouseEnter={handleMenuMouseEnter}
          onMouseLeave={handleMenuMouseLeave}
          className="hidden lg:block absolute left-0 right-0 top-16 bg-white border-b border-[#E6E0D8] shadow-[0_24px_48px_-12px_rgba(35,25,23,0.12)] z-50"
        >
          <div className="max-w-[1440px] mx-auto px-8 py-8">
            <div className="grid grid-cols-5 xl:grid-cols-9 gap-6 pb-8 border-b border-[#F0EBE4]">
              {MEGA_MENU_COLUMNS.map((col) => (
                <div key={col.title} className="space-y-3">
                  <Link
                    to={col.to}
                    className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#231917] hover:text-[#8C5A3C]"
                  >
                    {col.title}
                  </Link>
                  <ul className="space-y-2">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          to={link.to}
                          className="text-[13px] text-[#5C4D44] hover:text-[#141210] transition-colors block"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* 3 Editorial Collection Imagery Panels */}
            <div className="pt-6 grid grid-cols-3 gap-6">
              {MEGA_MENU_FEATURES.map((feat) => (
                <Link
                  key={feat.title}
                  to={feat.to}
                  className="group relative h-36 overflow-hidden bg-[#F5F1EB] flex items-end"
                >
                  <img
                    src={feat.image}
                    alt={feat.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="relative z-10 p-4 w-full flex items-end justify-between text-white">
                    <div>
                      <p className="text-sm font-medium">{feat.title}</p>
                      <p className="text-xs text-white/80">{feat.subtitle}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {isSearchOpen && (
        <div className="absolute left-0 right-0 top-16 bg-white border-b border-[#E6E0D8] shadow-[0_20px_40px_-15px_rgba(20,18,16,0.14)] z-50 max-h-[80vh] overflow-y-auto">
          <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 sm:gap-3 border-b border-[#231917] pb-2">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#6E6259] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kurtis, linen co-ords, dresses..."
                className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-[#141210] placeholder:text-[#8E837A] focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 sm:px-4 py-2 bg-[#231917] text-white text-xs font-medium whitespace-nowrap shrink-0 hover:bg-[#3A2B27] transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="w-9 h-9 flex items-center justify-center text-[#6E6259] hover:text-[#141210] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            {trimmedQuery && (
              <div className="pt-5">
                {searchResults.length > 0 ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#6E6259]">
                      <span>Quick matches for &ldquo;{searchQuery.trim()}&rdquo;</span>
                      <Link
                        to={`/shop?q=${encodeURIComponent(searchQuery.trim())}`}
                        className="font-medium text-[#231917] underline underline-offset-4"
                      >
                        View all results
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {searchResults.map((p) => (
                        <Link
                          key={p.id}
                          to={`/product/${p.slug}`}
                          className="flex items-center gap-3 p-2 hover:bg-[#FAF8F5] border border-transparent hover:border-[#E6E0D8] transition-colors"
                        >
                          <div className="w-12 h-16 shrink-0 overflow-hidden bg-[#F5F1EB]">
                            <ProductVisual
                              name={p.name}
                              primaryImage={p.primaryImage}
                              silhouette={p.silhouette}
                              patternType={p.patternType}
                              accentHex={p.accentHex}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-[#6E6259]">{p.categoryLabel}</p>
                            <p className="text-sm font-medium text-[#141210] truncate">{p.name}</p>
                            <p className="text-xs font-semibold tabular-nums text-[#141210] mt-0.5">
                              {formatINR(p.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#6E6259]">
                    No items matched &ldquo;{searchQuery.trim()}&rdquo;. Try searching for Kurtis, Dresses, Linen, or Trousers.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Slide-Out Navigation Drawer (Portaled to document.body to escape header backdrop-blur containing block & z-40 stacking context) */}
      {isMobileDrawerOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            <div
              className="fixed inset-0 bg-black/55"
              onClick={() => setIsMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <aside
              aria-label="Mobile navigation"
              className="relative z-10 w-[88vw] max-w-[340px] h-[100dvh] max-h-screen bg-[#FFFFFF] text-[#141210] overflow-y-auto overscroll-contain flex flex-col justify-between p-5 sm:p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E0D8]">
                  <Link
                    to="/"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="font-editorial text-lg min-[360px]:text-xl font-semibold tracking-[0.06em] text-[#231917] uppercase"
                  >
                    {siteConfig.brandName}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    aria-label="Close mobile menu"
                    className="w-11 h-11 -mr-2 flex items-center justify-center text-[#231917] hover:bg-[#F3EFEA] transition-colors shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav
                  aria-label="Mobile category links"
                  className="py-3 divide-y divide-[#F0EBE4]"
                >
                  {[
                    { label: 'Home', to: '/' },
                    { label: 'New Arrivals', to: '/new-arrivals' },
                    { label: 'Best Sellers', to: '/best-sellers' },
                    { label: 'Shop All', to: '/shop' },
                    { label: 'Kurtis', to: '/category/kurtis' },
                    { label: 'Dresses', to: '/category/dresses' },
                    { label: 'Co-ord Sets', to: '/category/co-ord-sets' },
                    { label: 'Tops', to: '/category/tops' },
                    { label: 'Bottoms', to: '/category/bottoms' },
                    { label: 'Accessories', to: '/category/accessories' },
                  ].map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setIsMobileDrawerOpen(false)}
                      className="flex items-center justify-between py-3.5 text-sm font-medium text-[#141210] hover:text-[#8C5A3C] transition-colors"
                    >
                      <span>{link.label}</span>
                      <ChevronRight className="w-4 h-4 text-[#8E837A] shrink-0" />
                    </Link>
                  ))}
                </nav>

                <div className="pt-4 border-t border-[#E6E0D8] space-y-1 text-sm text-[#5C4D44]">
                  <Link
                    to="/wishlist"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="block py-2 hover:text-[#141210]"
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="block py-2 hover:text-[#141210]"
                  >
                    Shopping Cart ({itemCount})
                  </Link>
                  <Link
                    to="/account"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="block py-2 hover:text-[#141210]"
                  >
                    My Account
                  </Link>
                  <Link
                    to="/size-guide"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="block py-2 hover:text-[#141210]"
                  >
                    Size Guide
                  </Link>
                  <Link
                    to="/about"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="block py-2 hover:text-[#141210]"
                  >
                    About Us
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="block py-2 hover:text-[#141210]"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>

              <div className="pt-6 mt-4 border-t border-[#E6E0D8] text-xs text-[#6E6259]">
                <p className="font-medium text-[#231917]">WhatsApp Customer Support</p>
                <p className="mt-1">{siteConfig.whatsapp.displayNumber}</p>
              </div>
            </aside>
          </div>,
          document.body
        )}
    </header>
  );
}
