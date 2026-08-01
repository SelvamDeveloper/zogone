import { useEffect, useState, type FormEvent } from 'react';
import { adminApi } from '../../api/admin';
import type { CmsContent } from '../../types/catalog';
import ImageUploadField from '../../components/admin/ImageUploadField';
import Button from '../../components/zogone/Button';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';

export default function AdminCmsPage() {
  const [cms, setCms] = useState<CmsContent | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<'hero' | 'tiles' | 'banners' | 'sections' | 'layout'>('hero');

  useEffect(() => {
    adminApi
      .cms()
      .then((res) => setCms(res.data))
      .catch((err) => zgToast.error(getApiErrorMessage(err, 'Failed to load CMS')));
  }, []);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!cms) return;
    setBusy(true);
    try {
      const { data } = await adminApi.updateCms(cms);
      setCms(data);
      zgToast.success('Website content saved');
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Save failed'));
    } finally {
      setBusy(false);
    }
  }

  if (!cms) return <p className="zg-admin-empty">Loading content manager…</p>;

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Content & layout</h1>
          <p>Hero images, banners, section copy, and product grid layout.</p>
        </div>
      </header>

      <div className="zg-admin-tabs" role="tablist">
        {(
          [
            ['hero', 'Hero slides'],
            ['tiles', 'Promo tiles'],
            ['banners', 'Banner pair'],
            ['sections', 'Section copy'],
            ['layout', 'Product layout'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            className={tab === id ? 'is-active' : undefined}
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={onSave}>
        {tab === 'hero' ? (
          <div className="zg-admin-stack">
            {cms.heroSlides.map((slide, idx) => (
              <div key={slide.id} className="zg-admin-card zg-admin-form zg-admin-form--grid">
                <h2 className="zg-admin-span-2">Slide {idx + 1}</h2>
                <label className="zg-admin-span-2">
                  Title (use Enter for line break)
                  <textarea
                    value={slide.title}
                    onChange={(e) => {
                      const heroSlides = [...cms.heroSlides];
                      heroSlides[idx] = { ...slide, title: e.target.value };
                      setCms({ ...cms, heroSlides });
                    }}
                  />
                </label>
                <label className="zg-admin-span-2">
                  Subtitle
                  <input
                    value={slide.subtitle}
                    onChange={(e) => {
                      const heroSlides = [...cms.heroSlides];
                      heroSlides[idx] = { ...slide, subtitle: e.target.value };
                      setCms({ ...cms, heroSlides });
                    }}
                  />
                </label>
                <label>
                  CTA label
                  <input
                    value={slide.cta}
                    onChange={(e) => {
                      const heroSlides = [...cms.heroSlides];
                      heroSlides[idx] = { ...slide, cta: e.target.value };
                      setCms({ ...cms, heroSlides });
                    }}
                  />
                </label>
                <label>
                  Link
                  <input
                    value={slide.link}
                    onChange={(e) => {
                      const heroSlides = [...cms.heroSlides];
                      heroSlides[idx] = { ...slide, link: e.target.value };
                      setCms({ ...cms, heroSlides });
                    }}
                  />
                </label>
                <div className="zg-admin-span-2">
                  <ImageUploadField
                    label="Hero image"
                    value={slide.image}
                    onChange={(url) => {
                      const heroSlides = [...cms.heroSlides];
                      heroSlides[idx] = { ...slide, image: url };
                      setCms({ ...cms, heroSlides });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === 'tiles' ? (
          <div className="zg-admin-stack">
            {cms.promoTiles.map((tile, idx) => (
              <div key={tile.id} className="zg-admin-card zg-admin-form zg-admin-form--grid">
                <h2 className="zg-admin-span-2">Tile {idx + 1}</h2>
                <label>
                  Eyebrow
                  <input
                    value={tile.eyebrow}
                    onChange={(e) => {
                      const promoTiles = [...cms.promoTiles];
                      promoTiles[idx] = { ...tile, eyebrow: e.target.value };
                      setCms({ ...cms, promoTiles });
                    }}
                  />
                </label>
                <label>
                  Title
                  <input
                    value={tile.title}
                    onChange={(e) => {
                      const promoTiles = [...cms.promoTiles];
                      promoTiles[idx] = { ...tile, title: e.target.value };
                      setCms({ ...cms, promoTiles });
                    }}
                  />
                </label>
                <label>
                  CTA
                  <input
                    value={tile.cta}
                    onChange={(e) => {
                      const promoTiles = [...cms.promoTiles];
                      promoTiles[idx] = { ...tile, cta: e.target.value };
                      setCms({ ...cms, promoTiles });
                    }}
                  />
                </label>
                <label>
                  Link
                  <input
                    value={tile.link}
                    onChange={(e) => {
                      const promoTiles = [...cms.promoTiles];
                      promoTiles[idx] = { ...tile, link: e.target.value };
                      setCms({ ...cms, promoTiles });
                    }}
                  />
                </label>
                <div className="zg-admin-span-2">
                  <ImageUploadField
                    label="Tile image"
                    value={tile.image}
                    onChange={(url) => {
                      const promoTiles = [...cms.promoTiles];
                      promoTiles[idx] = { ...tile, image: url };
                      setCms({ ...cms, promoTiles });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === 'banners' ? (
          <div className="zg-admin-stack">
            {cms.bannerPair.map((banner, idx) => (
              <div key={banner.id} className="zg-admin-card zg-admin-form zg-admin-form--grid">
                <h2 className="zg-admin-span-2">Banner {idx + 1}</h2>
                <label>
                  Title
                  <input
                    value={banner.title}
                    onChange={(e) => {
                      const bannerPair = [...cms.bannerPair];
                      bannerPair[idx] = { ...banner, title: e.target.value };
                      setCms({ ...cms, bannerPair });
                    }}
                  />
                </label>
                <label>
                  CTA
                  <input
                    value={banner.cta}
                    onChange={(e) => {
                      const bannerPair = [...cms.bannerPair];
                      bannerPair[idx] = { ...banner, cta: e.target.value };
                      setCms({ ...cms, bannerPair });
                    }}
                  />
                </label>
                <label className="zg-admin-span-2">
                  Link
                  <input
                    value={banner.link}
                    onChange={(e) => {
                      const bannerPair = [...cms.bannerPair];
                      bannerPair[idx] = { ...banner, link: e.target.value };
                      setCms({ ...cms, bannerPair });
                    }}
                  />
                </label>
                <div className="zg-admin-span-2">
                  <ImageUploadField
                    label="Banner image"
                    value={banner.image}
                    onChange={(url) => {
                      const bannerPair = [...cms.bannerPair];
                      bannerPair[idx] = { ...banner, image: url };
                      setCms({ ...cms, bannerPair });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === 'sections' ? (
          <div className="zg-admin-card zg-admin-form zg-admin-form--grid">
            {(
              [
                ['limitedEyebrow', 'Limited collection eyebrow'],
                ['limitedTitle', 'Limited collection title'],
                ['limitedSub', 'Limited collection subtitle'],
                ['arrivalsTitle', 'New arrivals title'],
                ['arrivalsSub', 'New arrivals subtitle'],
                ['featuredTitle', 'Featured title'],
                ['journalTitle', 'Journal / blog title'],
                ['journalSub', 'Journal subtitle'],
                ['reviewQuote', 'Review quote'],
                ['instagramHandle', 'Instagram handle'],
                ['instagramSub', 'Instagram subtitle'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className={key.includes('Sub') || key === 'reviewQuote' ? 'zg-admin-span-2' : undefined}>
                {label}
                {key === 'reviewQuote' || key.includes('Sub') ? (
                  <textarea
                    value={cms.sections[key] || ''}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        sections: { ...cms.sections, [key]: e.target.value },
                      })
                    }
                  />
                ) : (
                  <input
                    value={cms.sections[key] || ''}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        sections: { ...cms.sections, [key]: e.target.value },
                      })
                    }
                  />
                )}
              </label>
            ))}
          </div>
        ) : null}

        {tab === 'layout' ? (
          <div className="zg-admin-card zg-admin-form zg-admin-form--grid">
            <h2 className="zg-admin-span-2">Product layout</h2>
            <label>
              Home grid columns
              <select
                value={cms.productLayout.homeGridColumns}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    productLayout: {
                      ...cms.productLayout,
                      homeGridColumns: Number(e.target.value) as 2 | 3 | 4,
                    },
                  })
                }
              >
                <option value={2}>2 columns</option>
                <option value={3}>3 columns</option>
                <option value={4}>4 columns</option>
              </select>
            </label>
            <label>
              Shop grid columns
              <select
                value={cms.productLayout.shopGridColumns}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    productLayout: {
                      ...cms.productLayout,
                      shopGridColumns: Number(e.target.value) as 2 | 3 | 4,
                    },
                  })
                }
              >
                <option value={2}>2 columns</option>
                <option value={3}>3 columns</option>
                <option value={4}>4 columns</option>
              </select>
            </label>
            <label>
              Card style
              <select
                value={cms.productLayout.cardStyle}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    productLayout: {
                      ...cms.productLayout,
                      cardStyle: e.target.value as CmsContent['productLayout']['cardStyle'],
                    },
                  })
                }
              >
                <option value="minimal">Minimal</option>
                <option value="bordered">Bordered</option>
                <option value="overlay">Overlay</option>
              </select>
            </label>
            <label>
              Image aspect
              <select
                value={cms.productLayout.imageAspect}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    productLayout: {
                      ...cms.productLayout,
                      imageAspect: e.target.value as CmsContent['productLayout']['imageAspect'],
                    },
                  })
                }
              >
                <option value="portrait">Portrait</option>
                <option value="square">Square</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <label className="zg-admin-check">
              <input
                type="checkbox"
                checked={cms.productLayout.showEdition}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    productLayout: { ...cms.productLayout, showEdition: e.target.checked },
                  })
                }
              />
              Show edition / category line
            </label>
            <label className="zg-admin-check">
              <input
                type="checkbox"
                checked={cms.productLayout.showCompareAt}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    productLayout: { ...cms.productLayout, showCompareAt: e.target.checked },
                  })
                }
              />
              Show compare-at price
            </label>
          </div>
        ) : null}

        <div className="zg-admin-form__row" style={{ marginTop: 16 }}>
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save content'}
          </Button>
        </div>
      </form>
    </div>
  );
}
