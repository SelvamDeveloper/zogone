import { useEffect, useState } from 'react';
import { catalogApi } from '../api/client';
import type { SiteSettings } from '../types/admin';
import { NEWSLETTER, PROMO_BAR, SITE } from '../content/site';

const fallback: SiteSettings = {
  promoBar: PROMO_BAR,
  newsletterHeading: NEWSLETTER.heading,
  newsletterText: NEWSLETTER.text,
  contactEmail: SITE.email,
  contactPhone: SITE.phoneDisplay,
  storeNote: 'Online only — India',
};

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(fallback);

  useEffect(() => {
    catalogApi
      .settings()
      .then((res) => setSettings(res.data))
      .catch(() => {
        /* keep fallback */
      });
  }, []);

  return settings;
}
