import { MessageCircle } from 'lucide-react';
import { siteConfig } from '@/src/config/siteConfig';
import { buildSupportWhatsAppUrl } from '@/src/services/whatsappService';

export function FloatingWhatsApp() {
  return (
    <a
      href={buildSupportWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp (${siteConfig.whatsapp.displayNumber})`}
      title={`WhatsApp Support · ${siteConfig.whatsapp.displayNumber}`}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 inline-flex items-center gap-2.5 px-4 py-3 bg-[#231917] text-white text-xs font-medium shadow-[0_12px_28px_-6px_rgba(35,25,23,0.35)] hover:bg-[#3A2B27] transition-transform duration-150 hover:-translate-y-0.5 rounded-full"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Support</span>
    </a>
  );
}
