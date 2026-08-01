import { useEffect, useState, type FormEvent } from 'react';
import { adminApi } from '../../api/admin';
import type { Collection } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

const empty = {
  name: '',
  slug: '',
  status: 'draft',
  editionSize: '25',
  tagline: '',
  story: '',
};

export default function AdminCollectionsPage() {
  const [items, setItems] = useState<Collection[]>([]);
  const [form, setForm] = useState(empty);

  async function load() {
    const { data } = await adminApi.collections();
    setItems(data);
  }

  useEffect(() => {
    void load().catch((err) => zgToast.error(getApiErrorMessage(err, 'Load failed')));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await adminApi.createCollection({
        ...form,
        editionSize: Number(form.editionSize) || 0,
      });
      setForm(empty);
      zgToast.success('Drop created');
      await load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Create failed'));
    }
  }

  async function setStatus(id: string, status: string) {
    try {
      await adminApi.updateCollection(id, { status });
      zgToast.success(`Marked ${status}`);
      await load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Update failed'));
    }
  }

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Delete “${name}”?`)) return;
    try {
      await adminApi.deleteCollection(id);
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
          <h1>Drops</h1>
          <p>Control which collection is live on the storefront.</p>
        </div>
      </header>

      <form className="zg-admin-card zg-admin-form zg-admin-form--grid" onSubmit={onCreate}>
        <label>
          Name
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </label>
        <label>
          Slug
          <input value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
        </label>
        <label>
          Status
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="draft">draft</option>
            <option value="live">live</option>
            <option value="closed">closed</option>
          </select>
        </label>
        <label>
          Edition size
          <input
            type="number"
            min={0}
            value={form.editionSize}
            onChange={(e) => setForm((f) => ({ ...f, editionSize: e.target.value }))}
          />
        </label>
        <label className="zg-admin-span-2">
          Tagline
          <input
            value={form.tagline}
            onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
          />
        </label>
        <label className="zg-admin-span-2">
          Story
          <textarea
            value={form.story}
            onChange={(e) => setForm((f) => ({ ...f, story: e.target.value }))}
          />
        </label>
        <div className="zg-admin-span-2">
          <Button type="submit">Add drop</Button>
        </div>
      </form>

      <div className="zg-admin-card">
        <div className="zg-admin-table-wrap">
          <table className="zg-admin-table">
            <thead>
              <tr>
                <th>Drop</th>
                <th>Status</th>
                <th>Edition</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.name}</strong>
                    <br />
                    <span style={{ fontSize: 12, color: 'var(--zg-stone)' }}>{c.tagline}</span>
                  </td>
                  <td>
                    <span className="zg-admin-badge">{c.status}</span>
                  </td>
                  <td>{c.editionSize}</td>
                  <td>
                    <div className="zg-admin-actions">
                      {c.status !== 'live' ? (
                        <Button variant="text" onClick={() => setStatus(c.id, 'live')}>
                          Make live
                        </Button>
                      ) : null}
                      {c.status !== 'closed' ? (
                        <Button variant="text" onClick={() => setStatus(c.id, 'closed')}>
                          Close
                        </Button>
                      ) : null}
                      <Button variant="text" onClick={() => onDelete(c.id, c.name)}>
                        Delete
                      </Button>
                    </div>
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
