import { useEffect, useState } from 'react';
import { catalogApi } from '../api/client';
import type { CmsContent } from '../types/catalog';
import {
  BANNER_PAIR,
  HERO_SLIDES,
  PROMO_TILES,
} from '../content/site';

const fallback: CmsContent = {
  heroSlides: HERO_SLIDES.map((s) => ({
    id: String(s.id),
    title: s.title,
    subtitle: s.subtitle,
    cta: s.cta,
    link: '/shop/',
    image: s.image,
  })),
  promoTiles: PROMO_TILES.map((t, i) => ({
    id: `tile-${i + 1}`,
    eyebrow: t.eyebrow,
    title: t.title,
    cta: t.cta,
    link: '/shop/',
    image: t.image,
  })),
  bannerPair: BANNER_PAIR.map((b, i) => ({
    id: `banner-${i + 1}`,
    title: b.title,
    cta: b.cta,
    link: '/shop/',
    image: b.image,
  })),
  sections: {
    limitedEyebrow: 'Drop 01',
    limitedTitle: 'Limited Collection',
    limitedSub: 'Numbered bleach-art pieces — when a drop closes, it closes.',
    arrivalsTitle: 'New Arrivals',
    arrivalsSub: 'Fresh from the current drop.',
    featuredTitle: 'Featured Pieces',
    journalTitle: 'Drop notes',
    journalSub: 'Craft, materials, and the lore behind each release.',
    reviewQuote:
      'Soft heavy cotton, quiet bleach work — feels rare without screaming for attention.',
    instagramHandle: '@zogonedotcom',
    instagramSub: 'Drops, process, and quiet details — on Instagram.',
  },
  productLayout: {
    homeGridColumns: 2,
    shopGridColumns: 3,
    cardStyle: 'minimal',
    imageAspect: 'portrait',
    showEdition: true,
    showCompareAt: true,
  },
};

export function useCms() {
  const [cms, setCms] = useState<CmsContent>(fallback);

  useEffect(() => {
    catalogApi
      .cms()
      .then((res) => setCms(res.data))
      .catch(() => {
        /* keep fallback */
      });
  }, []);

  return cms;
}
