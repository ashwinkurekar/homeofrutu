import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CartDrawer } from '@/src/components/CartDrawer';
import { FloatingWhatsApp } from '@/src/components/FloatingWhatsApp';
import { Footer } from '@/src/components/Footer';
import { Header } from '@/src/components/Header';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, search]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141210] overflow-x-clip">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <FloatingWhatsApp />
    </div>
  );
}
