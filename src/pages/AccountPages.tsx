import { useState } from 'react';
import { Heart, Info, MessageCircle, ShoppingBag, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { useCart } from '@/src/context/CartContext';
import { useWishlist } from '@/src/context/WishlistContext';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

function AuthPhaseNotice() {
  return (
    <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D8] text-xs text-[#5C4D44] flex items-start gap-2.5">
      <Info className="w-4 h-4 text-[#231917] shrink-0 mt-0.5" />
      <span>
        <strong className="text-[#141210]">Frontend Preview Phase:</strong> Customer accounts and password authentication will be activated when Supabase Auth is connected in the backend phase. No credentials are stored in browser storage.
      </span>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setNotice('Please enter a valid email address.');
      return;
    }
    setNotice(
      'Sign-in is currently a frontend placeholder. Authentication will be activated once Supabase Auth is integrated.'
    );
  };

  return (
    <div className="bg-white py-14 sm:py-20 px-4">
      <PageMeta title={`Sign In — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto border border-[#E6E0D8] p-7 sm:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-medium text-[#141210] mt-1">
            Customer Sign In
          </h1>
        </div>

        <AuthPhaseNotice />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#231917] mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[#231917]">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#6E6259] hover:text-[#141210] underline underline-offset-4"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              disabled
              placeholder="Enabled after backend integration"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E6E0D8] text-sm text-[#8E837A]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
          >
            Sign In (Preview)
          </button>
        </form>

        {notice && (
          <p className="p-3 bg-[#FAF8F5] border border-[#231917] text-xs text-[#141210]">
            {notice}
          </p>
        )}

        <div className="pt-4 border-t border-[#E6E0D8] flex items-center justify-between text-xs text-[#5C4D44]">
          <span>New to {siteConfig.brandName}?</span>
          <Link to="/register" className="font-semibold text-[#231917] underline underline-offset-4">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setNotice('Please provide a valid full name and email address.');
      return;
    }
    setNotice(
      'Registration is a frontend placeholder right now. Accounts will be created via Supabase Auth in the next phase.'
    );
  };

  return (
    <div className="bg-white py-14 sm:py-20 px-4">
      <PageMeta title={`Create Account — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto border border-[#E6E0D8] p-7 sm:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-medium text-[#141210] mt-1">
            Create Account
          </h1>
        </div>

        <AuthPhaseNotice />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#231917] mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#231917] mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#231917] mb-1">
              Password
            </label>
            <input
              type="password"
              disabled
              placeholder="Enabled after backend integration"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E6E0D8] text-sm text-[#8E837A]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
          >
            Register (Preview)
          </button>
        </form>

        {notice && (
          <p className="p-3 bg-[#FAF8F5] border border-[#231917] text-xs text-[#141210]">
            {notice}
          </p>
        )}

        <div className="pt-4 border-t border-[#E6E0D8] flex items-center justify-between text-xs text-[#5C4D44]">
          <span>Already have an account?</span>
          <Link to="/login" className="font-semibold text-[#231917] underline underline-offset-4">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setNotice('Please enter a valid email address.');
      return;
    }
    setNotice(
      'Password reset links will be sent via Supabase Auth once the backend integration phase is active.'
    );
  };

  return (
    <div className="bg-white py-14 sm:py-20 px-4">
      <PageMeta title={`Reset Password — ${siteConfig.brandName}`} />
      <div className="max-w-md mx-auto border border-[#E6E0D8] p-7 sm:p-10 space-y-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-medium text-[#141210] mt-1">
            Forgot Password
          </h1>
        </div>

        <AuthPhaseNotice />

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#231917] mb-1">
              Registered Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 border border-[#E6E0D8] focus:border-[#231917] text-sm focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#3A2B27] transition-colors"
          >
            Request Reset (Preview)
          </button>
        </form>

        {notice && (
          <p className="p-3 bg-[#FAF8F5] border border-[#231917] text-xs text-[#141210]">
            {notice}
          </p>
        )}

        <div className="pt-4 border-t border-[#E6E0D8] text-xs">
          <Link to="/login" className="font-semibold text-[#231917] underline underline-offset-4">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function MyAccountPage() {
  const { itemCount, estimatedTotal } = useCart();
  const { wishlistCount } = useWishlist();

  return (
    <div className="bg-white">
      <PageMeta title={`My Account — ${siteConfig.brandName}`} />

      <section className="bg-[#FAF8F5] border-b border-[#E6E0D8]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
              Customer Portal · {siteConfig.brandName}
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141210] mt-1.5">
              My Account
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-5 py-2.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.12em]"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 border border-[#231917] text-[#141210] text-xs font-semibold uppercase tracking-[0.12em]"
            >
              Register
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <AuthPhaseNotice />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 border border-[#E6E0D8] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6E6259]">
              <User className="w-4 h-4 text-[#231917]" />
              <span>Profile Status</span>
            </div>
            <p className="text-lg font-medium text-[#141210]">Guest Browsing Session</p>
            <p className="text-xs text-[#5C4D44]">
              Your bag and wishlist are saved locally in this browser. Sign-in and saved addresses will go live with Supabase.
            </p>
          </div>

          <Link
            to="/cart"
            className="p-6 border border-[#E6E0D8] hover:border-[#231917] transition-colors space-y-3 block"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6E6259]">
              <ShoppingBag className="w-4 h-4 text-[#231917]" />
              <span>Active Shopping Bag</span>
            </div>
            <p className="text-lg font-medium text-[#141210] tabular-nums">
              {itemCount} {itemCount === 1 ? 'Item' : 'Items'} · {formatINR(estimatedTotal)}
            </p>
            <p className="text-xs text-[#231917] underline underline-offset-4">
              Review Cart &amp; Order via WhatsApp
            </p>
          </Link>

          <Link
            to="/wishlist"
            className="p-6 border border-[#E6E0D8] hover:border-[#231917] transition-colors space-y-3 block"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#6E6259]">
              <Heart className="w-4 h-4 text-[#231917]" />
              <span>Saved Wishlist</span>
            </div>
            <p className="text-lg font-medium text-[#141210] tabular-nums">
              {wishlistCount} {wishlistCount === 1 ? 'Piece' : 'Pieces'} Saved
            </p>
            <p className="text-xs text-[#231917] underline underline-offset-4">
              Open Wishlist
            </p>
          </Link>
        </div>

        <div className="p-6 bg-[#FAF8F5] border border-[#E6E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[#141210]">
              Order Status &amp; Concierge Support
            </h2>
            <p className="text-xs text-[#5C4D44] mt-1">
              Placed an order via WhatsApp? Reply in your chat thread with {siteConfig.whatsapp.displayNumber} for live dispatch updates.
            </p>
          </div>
          <a
            href={buildSupportWhatsAppUrl('Hello HOUSE OF RUTU, I would like to check on my WhatsApp order status.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Check Order on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
