/** Default homepage CMS + product layout — seeded into store.cms */

export function defaultCms() {
  return {
    heroSlides: [
      {
        id: 'hero-1',
        title: 'Handmade bleach-art\nin ultra-limited drops',
        subtitle: 'Rare, story-driven pieces inspired by history, space, and mystery.',
        cta: 'Shop Drop 01',
        link: '/shop/',
        image:
          'https://zogone.com/wp-content/uploads/2023/09/20230930182310_fpdl.in_free-photo-new-colorful-tshirts-mockup-with-copy-space-drak-color-background_505522-801_large.jpg',
      },
      {
        id: 'hero-2',
        title: 'Numbered pieces.\nTiny editions.',
        subtitle: 'Each shirt is bleach-painted by hand on heavy cotton — no two are the same.',
        cta: 'Explore shop',
        link: '/shop/',
        image: 'https://zogone.com/wp-content/uploads/2023/09/black-blouse-store-scaled.jpg',
      },
      {
        id: 'hero-3',
        title: 'Quiet rarity.\nModern craft.',
        subtitle: 'Premium minimal apparel for collectors who notice the hidden details.',
        cta: 'Shop now',
        link: '/shop/',
        image:
          'https://zogone.com/wp-content/uploads/2023/09/shirt-mockup-concept-with-plain-clothing-1-scaled.jpg',
      },
    ],
    promoTiles: [
      {
        id: 'tile-1',
        eyebrow: 'CRAFT',
        title: 'Handmade Bleach Art',
        cta: 'SEE MORE',
        link: '/shop/',
        image:
          'https://zogone.com/wp-content/uploads/2023/09/shirt-mockup-concept-with-plain-clothing-1-scaled.jpg',
      },
      {
        id: 'tile-2',
        eyebrow: 'FIT',
        title: 'Fit & Comfort',
        cta: 'SHOP NOW',
        link: '/shop/',
        image: 'https://zogone.com/wp-content/uploads/2023/09/black-blouse-store-scaled-800x533.jpg',
      },
      {
        id: 'tile-3',
        eyebrow: 'DROPS',
        title: 'Ultra-Limited Editions',
        cta: 'SHOP NOW',
        link: '/shop/',
        image:
          'https://zogone.com/wp-content/uploads/2023/09/20230930182419_fpdl.in_black-cap-mockup-template-ai-generated_698858-942_medium.jpg',
      },
    ],
    bannerPair: [
      {
        id: 'banner-1',
        title: 'Drop 01 — Shadow Orbit',
        cta: 'SHOP DROP',
        link: '/shop/',
        image:
          'https://zogone.com/wp-content/uploads/2023/09/20230930182844_fpdl.in_indigo-tshirt-hanger-photo-realistic-illustration_676904-8933_large.jpg',
      },
      {
        id: 'banner-2',
        title: 'Heavy cotton. Soft fit.',
        cta: 'SEE DETAILS',
        link: '/shop/',
        image:
          'https://zogone.com/wp-content/uploads/2023/09/20230930182647_fpdl.in_olive-tshirt-hanger-photo-realistic-illustration_676904-8946_large.jpg',
      },
    ],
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
}
