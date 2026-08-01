import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import { paths } from '../../routes/paths';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';
import ImageUploadField from '../../components/admin/ImageUploadField';

type FormState = {
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  collectionSlug: string;
  price: string;
  compareAtPrice: string;
  edition: string;
  shortDescription: string;
  description: string;
  features: string;
  colors: string;
  sizes: string;
  tags: string;
  imageUrl: string;
  inStock: boolean;
};

const empty: FormState = {
  name: '',
  slug: '',
  category: 'Oversized Tee',
  categorySlug: 'oversized-tee',
  collectionSlug: 'shadow-orbit',
  price: '14999',
  compareAtPrice: '',
  edition: 'Drop 01 · Edition of 25',
  shortDescription: '',
  description: '',
  features: 'Cotton Interlock Fabric, 280 GSM Heavy Fit, Handmade Bleach Art',
  colors: 'Black',
  sizes: 'M, L',
  tags: 'limited, bleach-art',
  imageUrl: 'https://zogone.com/wp-content/uploads/2023/02/zogone-1.png',
  inStock: true,
};

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id && id !== 'new');
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(empty);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isEdit || !id) return;
    adminApi
      .product(id)
      .then(({ data }) => {
        setForm({
          name: data.name,
          slug: data.slug,
          category: data.category,
          categorySlug: data.categorySlug,
          collectionSlug: data.collectionSlug,
          price: String(data.price),
          compareAtPrice: data.compareAtPrice != null ? String(data.compareAtPrice) : '',
          edition: data.edition,
          shortDescription: data.shortDescription,
          description: data.description,
          features: data.features.join(', '),
          colors: data.colors.join(', '),
          sizes: data.sizes.join(', '),
          tags: data.tags.join(', '),
          imageUrl: data.images[0]?.url || '',
          inStock: data.inStock,
        });
      })
      .catch((err) => zgToast.error(getApiErrorMessage(err, 'Failed to load product')));
  }, [id, isEdit]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const body = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
    };
    try {
      if (isEdit && id) {
        await adminApi.updateProduct(id, body);
        zgToast.success('Product updated');
      } else {
        const { data } = await adminApi.createProduct(body);
        zgToast.success('Product created');
        navigate(paths.adminProductEdit(data.id));
        return;
      }
      navigate(paths.adminProducts);
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Save failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>{isEdit ? 'Edit product' : 'New product'}</h1>
          <p>Fields sync to the live storefront catalog immediately.</p>
        </div>
        <Link to={paths.adminProducts}>← Back</Link>
      </header>

      <form className="zg-admin-card zg-admin-form zg-admin-form--grid" onSubmit={onSubmit}>
        <label>
          Name
          <input required value={form.name} onChange={(e) => set('name', e.target.value)} />
        </label>
        <label>
          Slug
          <input value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto from name" />
        </label>
        <label>
          Category
          <input required value={form.category} onChange={(e) => set('category', e.target.value)} />
        </label>
        <label>
          Category slug
          <input value={form.categorySlug} onChange={(e) => set('categorySlug', e.target.value)} />
        </label>
        <label>
          Collection slug
          <input value={form.collectionSlug} onChange={(e) => set('collectionSlug', e.target.value)} />
        </label>
        <label>
          Edition
          <input value={form.edition} onChange={(e) => set('edition', e.target.value)} />
        </label>
        <label>
          Price (INR)
          <input required type="number" min={0} value={form.price} onChange={(e) => set('price', e.target.value)} />
        </label>
        <label>
          Compare-at price
          <input type="number" min={0} value={form.compareAtPrice} onChange={(e) => set('compareAtPrice', e.target.value)} />
        </label>
        <div className="zg-admin-span-2">
          <ImageUploadField
            label="Product image"
            required
            value={form.imageUrl}
            onChange={(url) => set('imageUrl', url)}
          />
        </div>
        <label className="zg-admin-span-2">
          Short description
          <textarea value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} />
        </label>
        <label className="zg-admin-span-2">
          Full description
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)} />
        </label>
        <label>
          Features (comma-separated)
          <input value={form.features} onChange={(e) => set('features', e.target.value)} />
        </label>
        <label>
          Tags
          <input value={form.tags} onChange={(e) => set('tags', e.target.value)} />
        </label>
        <label>
          Colors
          <input value={form.colors} onChange={(e) => set('colors', e.target.value)} />
        </label>
        <label>
          Sizes
          <input value={form.sizes} onChange={(e) => set('sizes', e.target.value)} />
        </label>
        <label className="zg-admin-check">
          <input
            type="checkbox"
            checked={form.inStock}
            onChange={(e) => set('inStock', e.target.checked)}
          />
          In stock
        </label>
        <div className="zg-admin-span-2 zg-admin-form__row">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save product'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => navigate(paths.adminProducts)}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
