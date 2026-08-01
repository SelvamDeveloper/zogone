import { useEffect, useState, type FormEvent } from 'react';
import { adminApi } from '../../api/admin';
import type { Category } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  async function load() {
    const { data } = await adminApi.categories();
    setItems(data);
  }

  useEffect(() => {
    void load().catch((err) => zgToast.error(getApiErrorMessage(err, 'Load failed')));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await adminApi.createCategory({ name, slug: slug || undefined });
      setName('');
      setSlug('');
      zgToast.success('Category created');
      await load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Create failed'));
    }
  }

  async function onDelete(id: string, label: string) {
    if (!window.confirm(`Delete “${label}”?`)) return;
    try {
      await adminApi.deleteCategory(id);
      zgToast.success('Deleted');
      await load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Delete failed'));
    }
  }

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Categories</h1>
          <p>Organize the shop taxonomy.</p>
        </div>
      </header>

      <form className="zg-admin-card zg-admin-form zg-admin-form--grid" onSubmit={onCreate}>
        <label>
          Name
          <input required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Slug
          <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="optional" />
        </label>
        <div className="zg-admin-span-2">
          <Button type="submit">Add category</Button>
        </div>
      </form>

      <div className="zg-admin-card">
        <div className="zg-admin-table-wrap">
          <table className="zg-admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Products</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.slug}</td>
                  <td>{c.count}</td>
                  <td>
                    <Button variant="text" onClick={() => onDelete(c.id, c.name)}>
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
