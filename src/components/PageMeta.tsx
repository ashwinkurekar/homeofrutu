import { useEffect } from 'react';
import { siteConfig } from '@/src/config/siteConfig';

interface PageMetaProps {
  title: string;
  description?: string;
}

export function PageMeta({ title, description }: PageMetaProps) {
  useEffect(() => {
    document.title = title.includes(siteConfig.brandName)
      ? title
      : `${title} — ${siteConfig.brandName}`;

    if (description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', description);
      }
    }
  }, [title, description]);

  return null;
}
