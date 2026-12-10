import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageMeta } from '@/src/components/PageMeta';
import { formatINR, siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

const FAQ_ITEMS = [
  {
    q: `How do I place an order on ${siteConfig.brandName}?`,
    a: `Add your favourite pieces to the shopping bag (or click "Buy Now through WhatsApp" directly on any product page), enter your delivery details, and click ORDER VIA WHATSAPP. Send the pre-filled WhatsApp message to ${siteConfig.whatsapp.displayNumber} and our studio team will confirm stock availability and share payment steps.`,
  },
  {
    q: 'Is my order confirmed automatically when WhatsApp opens?',
    a: 'No. Opening WhatsApp prepares your order summary, but your order is only confirmed once you send the message and receive a confirmation reply from our team.',
  },
  {
    q: 'How long does shipping take across India?',
    a: `In-stock garments are typically dispatched within ${siteConfig.shipping.estimatedDispatchDays} and delivered in ${siteConfig.shipping.estimatedDeliveryDays}. Orders of ${formatINR(siteConfig.shipping.freeShippingThreshold)} or above qualify for complimentary standard shipping.`,
  },
  {
    q: 'What if I am between two sizes?',
    a: 'Our silhouettes are cut for comfortable movement in natural cotton and linen. If you prefer a more relaxed drape—especially in straight kurtis or tailored trousers—we recommend sizing up. You can also check our Size Guide or message us on WhatsApp for garment-specific measurements.',
  },
  {
    q: 'Can I exchange a garment for another size?',
    a: 'Yes, unworn garments with original tags intact are eligible for size exchange under our Return & Exchange Policy (editable sample terms below).',
  },
  {
    q: 'Do you offer custom sleeve or length adjustments?',
    a: `Please mention any minor length preference in the "Delivery / Sizing Notes" box during WhatsApp checkout, and our team will confirm feasibility before dispatch.`,
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-white">
      <PageMeta
        title={`Frequently Asked Questions — ${siteConfig.brandName}`}
        description={`Answers to common questions about ordering via WhatsApp, sizing, shipping, and exchanges at ${siteConfig.brandName}.`}
      />

      <section className="bg-[#FAF8F5] border-b border-[#E6E0D8]">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            Client Care · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141210] mt-2">
            Frequently Asked Questions
          </h1>
        </div>
      </section>

      <div className="max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="divide-y divide-[#E6E0D8] border-y border-[#E6E0D8]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="text-base font-medium text-[#141210]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#5C4D44] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-[#5C4D44] leading-relaxed max-w-3xl">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 p-6 bg-[#FAF8F5] border border-[#E6E0D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#141210]">Still need assistance?</p>
            <p className="text-xs text-[#6E6259] mt-0.5">
              Chat with our styling &amp; order desk on WhatsApp ({siteConfig.whatsapp.displayNumber}).
            </p>
          </div>
          <a
            href={buildSupportWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 bg-[#231917] text-white text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export function SizeGuidePage() {
  return (
    <div className="bg-white">
      <PageMeta
        title={`Size Guide — ${siteConfig.brandName}`}
        description={`Body measurement charts and fit notes for kurtis, dresses, tops, and bottoms at ${siteConfig.brandName}.`}
      />

      <section className="bg-[#FAF8F5] border-b border-[#E6E0D8]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            Fit &amp; Measurements · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141210] mt-2">
            Size &amp; Fit Guide
          </h1>
          <p className="text-sm text-[#5C4D44] mt-3 max-w-2xl">
            Measurements below represent body measurements in inches. Natural cotton and linen weaves do not stretch—if you are between sizes, we recommend selecting the larger size.
          </p>
        </div>
      </section>

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div>
          <h2 className="font-editorial text-2xl font-medium text-[#141210] mb-4">
            Kurtis, Dresses, Tops &amp; Co-ord Sets (Body Measurements in Inches)
          </h2>
          <div className="overflow-x-auto border border-[#E6E0D8]">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-xs uppercase tracking-wider text-[#6E6259]">
                <tr>
                  <th className="py-3.5 px-5">Size</th>
                  <th className="py-3.5 px-5">Bust</th>
                  <th className="py-3.5 px-5">Waist</th>
                  <th className="py-3.5 px-5">Hip</th>
                  <th className="py-3.5 px-5">Shoulder</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE4]">
                {[
                  ['XS', '32"', '26"', '35"', '13.5"'],
                  ['S', '34"', '28"', '37"', '14.0"'],
                  ['M', '36"', '30"', '39"', '14.5"'],
                  ['L', '38"', '32"', '41"', '15.0"'],
                  ['XL', '40"', '34"', '43"', '15.5"'],
                  ['XXL', '42"', '36"', '45"', '16.0"'],
                ].map(([sz, bust, waist, hip, sh]) => (
                  <tr key={sz}>
                    <td className="py-3.5 px-5 font-semibold">{sz}</td>
                    <td className="py-3.5 px-5">{bust}</td>
                    <td className="py-3.5 px-5">{waist}</td>
                    <td className="py-3.5 px-5">{hip}</td>
                    <td className="py-3.5 px-5">{sh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="font-editorial text-2xl font-medium text-[#141210] mb-4">
            Bottoms: Wide-Leg Trousers, Straight Pants &amp; Palazzos
          </h2>
          <div className="overflow-x-auto border border-[#E6E0D8]">
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="bg-[#FAF8F5] border-b border-[#E6E0D8] text-xs uppercase tracking-wider text-[#6E6259]">
                <tr>
                  <th className="py-3.5 px-5">Size</th>
                  <th className="py-3.5 px-5">Waist</th>
                  <th className="py-3.5 px-5">Hip</th>
                  <th className="py-3.5 px-5">Inseam (Approx.)</th>
                  <th className="py-3.5 px-5">Outseam Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE4]">
                {[
                  ['XS', '26"', '35"', '27.5"', '38.5"'],
                  ['S', '28"', '37"', '27.5"', '39.0"'],
                  ['M', '30"', '39"', '28.0"', '39.5"'],
                  ['L', '32"', '41"', '28.0"', '40.0"'],
                  ['XL', '34"', '43"', '28.5"', '40.5"'],
                  ['XXL', '36"', '45"', '28.5"', '41.0"'],
                ].map(([sz, w, h, ins, out]) => (
                  <tr key={sz}>
                    <td className="py-3.5 px-5 font-semibold">{sz}</td>
                    <td className="py-3.5 px-5">{w}</td>
                    <td className="py-3.5 px-5">{h}</td>
                    <td className="py-3.5 px-5">{ins}</td>
                    <td className="py-3.5 px-5">{out}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-[#FAF8F5] border border-[#E6E0D8]">
          <div>
            <h3 className="text-sm font-semibold text-[#141210]">1. Bust</h3>
            <p className="text-xs text-[#5C4D44] mt-1 leading-relaxed">
              Measure horizontally across the fullest part of your chest with arms relaxed at your sides.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#141210]">2. Waist</h3>
            <p className="text-xs text-[#5C4D44] mt-1 leading-relaxed">
              Measure around the narrowest part of your natural waistline, keeping the tape comfortable.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#141210]">3. Hip</h3>
            <p className="text-xs text-[#5C4D44] mt-1 leading-relaxed">
              Stand with feet together and measure around the fullest part of your hips.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function PolicyLayout({
  title,
  subtitle,
  sections,
}: {
  title: string;
  subtitle: string;
  sections: Array<{ heading: string; body: string }>;
}) {
  return (
    <div className="bg-white">
      <PageMeta title={`${title} — ${siteConfig.brandName}`} description={subtitle} />

      <section className="bg-[#FAF8F5] border-b border-[#E6E0D8]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6259]">
            Store Policies · {siteConfig.brandName}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#141210] mt-2">
            {title}
          </h1>
          <p className="text-sm text-[#5C4D44] mt-3">{subtitle}</p>
        </div>
      </section>

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="p-4 bg-[#FAF8F5] border border-[#E6E0D8] text-xs text-[#5C4D44]">
          <strong className="text-[#141210]">Draft Policy Notice:</strong> {siteConfig.legalNotice}
        </div>

        {sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="font-editorial text-2xl font-medium text-[#141210]">
              {sec.heading}
            </h2>
            <p className="text-sm text-[#5C4D44] leading-relaxed">{sec.body}</p>
          </section>
        ))}

        <div className="pt-6 border-t border-[#E6E0D8] text-xs text-[#6E6259] flex flex-wrap gap-4">
          <span>Questions? Contact {siteConfig.contact.supportEmail}</span>
          <span>·</span>
          <Link to="/contact" className="underline text-[#231917]">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ShippingPolicyPage() {
  return (
    <PolicyLayout
      title="Shipping Policy"
      subtitle={`Dispatch timelines, delivery coverage, and shipping charges for ${siteConfig.brandName}.`}
      sections={[
        {
          heading: '01. Order Confirmation & Dispatch',
          body: `All orders submitted via WhatsApp (${siteConfig.whatsapp.displayNumber}) are verified for stock availability prior to confirmation. Confirmed orders for in-stock garments are dispatched within ${siteConfig.shipping.estimatedDispatchDays}.`,
        },
        {
          heading: '02. Shipping Rates Across India',
          body: `Standard shipping is complimentary on orders of ${formatINR(siteConfig.shipping.freeShippingThreshold)} or more. For orders below ${formatINR(siteConfig.shipping.freeShippingThreshold)}, a flat standard shipping fee of ${formatINR(siteConfig.shipping.standardShippingFee)} applies.`,
        },
        {
          heading: '03. Estimated Delivery Timeline',
          body: `Once dispatched, orders typically arrive within ${siteConfig.shipping.estimatedDeliveryDays} depending on your PIN code and courier serviceability.`,
        },
        {
          heading: '04. Order Updates',
          body: `Tracking details and courier partner links are shared directly on your WhatsApp order thread once your parcel leaves our studio.`,
        },
      ]}
    />
  );
}

export function ReturnPolicyPage() {
  return (
    <PolicyLayout
      title="Return & Exchange Policy"
      subtitle={`Sample size exchange and return guidelines for ${siteConfig.brandName}.`}
      sections={[
        {
          heading: '01. Eligibility Window',
          body: 'We offer size exchanges or store credit within 7 days of delivery for unworn, unwashed garments with all original tags and packaging intact.',
        },
        {
          heading: '02. Non-Returnable Items',
          body: 'Custom-altered pieces, accessories marked final sale, and garments showing signs of wear, fragrance, or washing are not eligible for return or exchange.',
        },
        {
          heading: '03. How to Request an Exchange',
          body: `Message us on WhatsApp at ${siteConfig.whatsapp.displayNumber} or email ${siteConfig.contact.supportEmail} with your order details and reason for exchange within 7 days of receiving your parcel.`,
        },
        {
          heading: '04. Damaged or Incorrect Parcels',
          body: 'If you receive a defective or incorrect item, please share a clear photo within 48 hours of delivery so we can arrange a prompt replacement.',
        },
      ]}
    />
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle={`How ${siteConfig.brandName} handles personal contact details, cart data, and future account information.`}
      sections={[
        {
          heading: '01. Local Browser Storage (Current Phase)',
          body: 'In this frontend storefront phase, your shopping cart and wishlist selections are stored locally in your browser using LocalStorage. No customer accounts or backend databases are active yet.',
        },
        {
          heading: '02. WhatsApp Order Details',
          body: 'When you choose to place an order via WhatsApp, your name, mobile number, and delivery address are formatted into a message that you review and send directly to our business WhatsApp number.',
        },
        {
          heading: '03. Purpose of Information',
          body: 'Contact and shipping details shared with us are used strictly to verify availability, dispatch your order, and provide customer support.',
        },
        {
          heading: '04. Owner Review Notice',
          body: `Before launching publicly or enabling user accounts, the ${siteConfig.brandName} owner must update this Privacy Policy with final legal entity details, cookie disclosures, and data retention practices.`,
        },
      ]}
    />
  );
}

export function TermsPolicyPage() {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle={`Storefront usage terms, WhatsApp ordering terms, and pricing disclaimers for ${siteConfig.brandName}.`}
      sections={[
        {
          heading: '01. Acceptance of Terms',
          body: `By accessing and browsing ${siteConfig.brandName}, you agree to these sample terms of use. The store owner must review and finalize these terms prior to commercial launch.`,
        },
        {
          heading: '02. WhatsApp Order Requests',
          body: 'Submitting an order request through WhatsApp does not constitute a binding contract or confirmed purchase until our studio team verifies inventory and confirms your order in writing.',
        },
        {
          heading: '03. Product Descriptions & Colour Accuracy',
          body: 'Natural dyed textiles and hand-block prints may show subtle artisanal variations. Screen calibration can also slightly affect shade perception.',
        },
        {
          heading: '04. Pricing & Availability',
          body: 'All product prices are listed in Indian Rupees (INR). Prices and stock availability are subject to change without prior notice.',
        },
      ]}
    />
  );
}
