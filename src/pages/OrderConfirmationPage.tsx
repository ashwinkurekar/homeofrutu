import { CheckCircle2, ArrowRight, MessageCircle } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const state = (location.state as {
    orderNumber?: string;
    paymentId?: string;
    totalAmount?: number;
  } | null) ?? null;

  return (
    <div className="bg-white py-12 sm:py-24 px-4">
      <PageMeta title={`Order Confirmed — ${siteConfig.brandName}`} />
      <div className="max-w-xl mx-auto p-6 sm:p-12 bg-[#FAF8F5] border border-[#E6E0D8] text-center space-y-5">
        <div className="w-14 h-14 mx-auto bg-[#231917] text-white flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#3C6E47] font-semibold">
          Payment Verified · Order Confirmed
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#141210]">
          Thank You for Your Order
        </h1>
        <p className="text-sm text-[#5C4D44]">
          Your payment has been verified and your order is now being prepared at {siteConfig.brandName}.
        </p>

        <div className="p-4 sm:p-5 bg-white border border-[#E6E0D8] text-left text-xs space-y-2.5 tabular-nums">
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <span className="text-[#6E6259]">Order Number</span>
            <span className="font-semibold text-[#141210] break-all">
              {state?.orderNumber || orderNumber}
            </span>
          </div>
          {state?.paymentId && (
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-[#6E6259]">Razorpay Payment ID</span>
              <span className="font-medium text-[#141210] break-all">{state.paymentId}</span>
            </div>
          )}
          {typeof state?.totalAmount === 'number' && (
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <span className="text-[#6E6259]">Amount Paid</span>
              <span className="font-semibold text-[#141210]">
                {formatINR(state.totalAmount)}
              </span>
            </div>
          )}
        </div>

        <div className="pt-3 flex flex-col sm:flex-row flex-wrap justify-center gap-3">
          <Link
            to="/account"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <span>View Order History</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
          <Link
            to="/shop"
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-6 py-3.5 border border-[#231917] text-[#141210] text-xs font-semibold uppercase tracking-[0.14em] bg-white"
          >
            Continue Shopping
          </Link>
        </div>

        <div className="pt-4 border-t border-[#E6E0D8] text-xs text-[#6E6259]">
          <a
            href={buildSupportWhatsAppUrl(
              `Hello HOUSE OF RUTU support, I have a question about order ${
                state?.orderNumber || orderNumber
              }.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#231917] underline underline-offset-4"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Questions? Chat with Support on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
