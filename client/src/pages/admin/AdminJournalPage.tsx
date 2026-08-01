import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/admin';
import type { JournalPost } from '../../types/admin';
import ImageUploadField from '../../components/admin/ImageUploadField';
import Button from '../../components/zogone/Button';
import { paths } from '../../routes/paths';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';

const empty = {
  title: '',
  slug: '',
  category: 'Notes',
  date: '',
  excerpt: '',
  body: '',
  image: '',
  status: 'published' as 'draft' | 'published',
};

export default function AdminJournalPage() {
  const [items, setItems] = useState<JournalPost[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data } = await adminApi.journal();
    setItems(data);
  }

  useEffect(() => {
    void load().catch((err) => zgToast.error(getApiErrorMessage(err, 'Load failed')));
  }, []);

  function startEdit(post: JournalPost) {
    setEditingId(post.id);
    setForm({
      title: post.title,
      slug: post.slug,
      category: post.category,
      date: post.date,
      excerpt: post.excerpt,
      body: post.body || '',
      image: post.image,
      status: post.status === 'draft' ? 'draft' : 'published',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    setEditingId(null);
    setForm(empty);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (editingId) {
        await adminApi.updateJournal(editingId, form);
        zgToast.success('Post updated');
      } else {
        await adminApi.createJournal(form);
        zgToast.success('Post created');
      }
      resetForm();
      await load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Save failed'));
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string, title: string) {
    if (!window.confirm(`Delete “${title}”?`)) return;
    try {
      await adminApi.deleteJournal(id);
      zgToast.success('Deleted');
      if (editingId === id) resetForm();
      await load();
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Delete failed'));
    }
  }

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Blog / Journal</h1>
          <p>Full posts with body content — shown on the homepage and /journal/.</p>
        </div>
        <Link to={paths.journal} className="zg-btn zg-btn--ghost zg-btn--md">
          View public blog
        </Link>
      </header>

      <form className="zg-admin-card zg-admin-form zg-admin-form--grid" onSubmit={onSubmit}>
        <h2 className="zg-admin-span-2">{editingId ? 'Edit post' : 'New post'}</h2>
        <label>
          Title
          <input
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
        </label>
        <label>
          Slug
          <input
            value={form.slug}
            placeholder="auto from title"
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
          />
        </label>
        <label>
          Category
          <input
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          />
        </label>
        <label>
          Date label
          <input
            value={form.date}
            placeholder="e.g. Drop 01"
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
        </label>
        <label>
          Status
          <select
            value={form.status}
            onChange={(e) =>
              setForm((f) => ({ ...f, status: e.target.value as 'draft' | 'published' }))
            }
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </label>
        <label>
          Excerpt
          <input
            value={form.excerpt}
            onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
          />
        </label>
        <div className="zg-admin-span-2">
          <ImageUploadField
            label="Cover image"
            required
            value={form.image}
            onChange={(url) => setForm((f) => ({ ...f, image: url }))}
          />
        </div>
        <label className="zg-admin-span-2">
          Body
          <textarea
            rows={8}
            value={form.body}
            placeholder="Full article text. Separate paragraphs with a blank line."
            onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
          />
        </label>
        <div className="zg-admin-span-2 zg-admin-form__row">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : editingId ? 'Update post' : 'Publish post'}
          </Button>
          {editingId ? (
            <Button type="button" variant="ghost" onClick={resetForm}>
              Cancel edit
            </Button>
          ) : null}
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
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {!items.length ? (
                <tr>
                  <td colSpan={5}>
                    <div className="zg-admin-empty zg-admin-empty--rich">
                      <strong>No posts yet</strong>
                      <p>Create your first drop note or blog article above.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img src={p.image} alt="" style={{ width: 72, height: 48, objectFit: 'cover' }} />
                    </td>
                    <td>
                      {p.title}
                      <br />
                      <span style={{ color: 'var(--zg-stone)', fontSize: 12 }}>/journal/{p.slug}/</span>
                    </td>
                    <td>{p.category}</td>
                    <td>
                      <span
                        className={
                          p.status === 'draft'
                            ? 'zg-admin-badge zg-admin-badge--warn'
                            : 'zg-admin-badge zg-admin-badge--ok'
                        }
                      >
                        {p.status || 'published'}
                      </span>
                    </td>
                    <td>
                      <div className="zg-admin-actions">
                        <Button variant="text" onClick={() => startEdit(p)}>
                          Edit
                        </Button>
                        <Button variant="text" onClick={() => onDelete(p.id, p.title)}>
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
