import { useEffect, useState, type FormEvent } from 'react';
import { adminApi } from '../../api/admin';
import type { JournalPost } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

const empty = {
  title: '',
  slug: '',
  category: 'Notes',
  date: '',
  excerpt: 'Continue Reading',
  image: '',
};

export default function AdminJournalPage() {
  const [items, setItems] = useState<JournalPost[]>([]);
  const [form, setForm] = useState(empty);

  async function load() {
    const { data } = await adminApi.journal();
    setItems(data);
  }

  useEffect(() => {
    void load().catch((err) => zgToast.error(getApiErrorMessage(err, 'Load failed')));
  }, []);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    try {
      await adminApi.createJournal(form);
      setForm(empty);
      zgToast.success('Post created');
      await load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Create failed'));
    }
  }

  async function onDelete(id: string, title: string) {
    if (!window.confirm(`Delete “${title}”?`)) return;
    try {
      await adminApi.deleteJournal(id);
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
          <h1>Journal</h1>
          <p>Drop notes and lore shown on the homepage.</p>
        </div>
      </header>

      <form className="zg-admin-card zg-admin-form zg-admin-form--grid" onSubmit={onCreate}>
        <label>
          Title
          <input
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </label>
        <label>
          Category
          <input
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          />
        </label>
        <label className="zg-admin-span-2">
          Image URL
          <input
            required
            value={form.image}
            onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
          />
        </label>
        <label className="zg-admin-span-2">
          Excerpt
          <input
            value={form.excerpt}
            onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
          />
        </label>
        <div className="zg-admin-span-2">
          <Button type="submit">Add post</Button>
        </div>
      </form>

      <div className="zg-admin-card">
        <div className="zg-admin-table-wrap">
          <table className="zg-admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Category</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td>
                    <img src={p.image} alt="" style={{ width: 72, height: 48, objectFit: 'cover' }} />
                  </td>
                  <td>{p.title}</td>
                  <td>{p.category}</td>
                  <td>
                    <Button variant="text" onClick={() => onDelete(p.id, p.title)}>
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
