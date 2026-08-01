import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { adminApi } from '../../api/admin';
import type { ContactMessage, ContactStatus } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

const FILTERS: Array<ContactStatus | 'all'> = ['all', 'new', 'read', 'archived'];

function statusBadge(status: ContactStatus) {
  if (status === 'new') return 'zg-admin-badge zg-admin-badge--warn';
  if (status === 'archived') return 'zg-admin-badge';
  return 'zg-admin-badge zg-admin-badge--ok';
}

export default function AdminContactsPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [status, setStatus] = useState<ContactStatus | 'all'>('all');
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const { data } = await adminApi.contacts({
        status,
        q: q.trim() || undefined,
      });
      setMessages(data);
      setError('');
      if (selectedId && !data.some((m) => m.id === selectedId)) {
        setSelectedId(data[0]?.id ?? null);
      } else if (!selectedId && data.length) {
        setSelectedId(data[0].id);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load messages'));
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload on filter only
  }, [status]);

  const selected = useMemo(
    () => messages.find((m) => m.id === selectedId) ?? null,
    [messages, selectedId],
  );

  async function setMessageStatus(id: string, next: ContactStatus) {
    setBusy(true);
    try {
      const { data } = await adminApi.updateContact(id, { status: next });
      setMessages((prev) => prev.map((m) => (m.id === id ? data : m)));
      zgToast.success(next === 'read' ? 'Marked as read' : `Marked as ${next}`);
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Update failed'));
    } finally {
      setBusy(false);
    }
  }

  async function onOpen(message: ContactMessage) {
    setSelectedId(message.id);
    if (message.status === 'new') {
      await setMessageStatus(message.id, 'read');
    }
  }

  async function onDelete(id: string) {
    if (!window.confirm('Delete this message permanently?')) return;
    setBusy(true);
    try {
      await adminApi.deleteContact(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setSelectedId((cur) => (cur === id ? null : cur));
      zgToast.success('Message deleted');
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Delete failed'));
    } finally {
      setBusy(false);
    }
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    load();
  }

  const newCount = messages.filter((m) => m.status === 'new').length;

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Contacts</h1>
          <p>
            Inbox for storefront messages
            {newCount ? ` · ${newCount} new` : ''}.
          </p>
        </div>
        <form className="zg-admin-toolbar" onSubmit={onSearch}>
          <input
            type="search"
            placeholder="Search name, email, subject…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search messages"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ContactStatus | 'all')}
            aria-label="Filter status"
          >
            {FILTERS.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All messages' : s}
              </option>
            ))}
          </select>
          <Button type="submit" variant="ghost">
            Search
          </Button>
        </form>
      </header>

      {error ? <p className="zg-error">{error}</p> : null}

      {!messages.length ? (
        <div className="zg-admin-card">
          <div className="zg-admin-empty zg-admin-empty--rich">
            <strong>No messages yet</strong>
            <p>
              When someone submits the Contact page form, their message shows up here so you can
              reply by email.
            </p>
          </div>
        </div>
      ) : (
        <div className="zg-admin-inbox">
          <div className="zg-admin-card zg-admin-inbox__list">
            <ul>
              {messages.map((msg) => (
                <li key={msg.id}>
                  <button
                    type="button"
                    className={
                      msg.id === selectedId
                        ? 'zg-admin-inbox__item is-active'
                        : 'zg-admin-inbox__item'
                    }
                    onClick={() => onOpen(msg)}
                  >
                    <span className="zg-admin-inbox__item-top">
                      <strong>{msg.name}</strong>
                      <span className={statusBadge(msg.status)}>{msg.status}</span>
                    </span>
                    <span className="zg-admin-inbox__subject">{msg.subject}</span>
                    <span className="zg-admin-inbox__meta">
                      {msg.email} · {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="zg-admin-card zg-admin-inbox__detail">
            {!selected ? (
              <p className="zg-admin-empty">Select a message to read it.</p>
            ) : (
              <>
                <div className="zg-admin-inbox__detail-head">
                  <div>
                    <h2>{selected.subject}</h2>
                    <p>
                      From{' '}
                      <a href={`mailto:${selected.email}`}>
                        {selected.name} &lt;{selected.email}&gt;
                      </a>
                    </p>
                    <p className="zg-admin-inbox__meta">
                      {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={statusBadge(selected.status)}>{selected.status}</span>
                </div>

                <div className="zg-admin-inbox__body">
                  {selected.message?.trim() ? selected.message : '(No message body)'}
                </div>

                <div className="zg-admin-actions">
                  <a
                    className="zg-btn zg-btn--primary zg-btn--md"
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  >
                    Reply by email
                  </a>
                  {selected.status !== 'read' ? (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => setMessageStatus(selected.id, 'read')}
                    >
                      Mark read
                    </Button>
                  ) : null}
                  {selected.status !== 'archived' ? (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => setMessageStatus(selected.id, 'archived')}
                    >
                      Archive
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={busy}
                      onClick={() => setMessageStatus(selected.id, 'read')}
                    >
                      Unarchive
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => onDelete(selected.id)}
                  >
                    Delete
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
