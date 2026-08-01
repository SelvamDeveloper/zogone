import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { catalogApi } from '../../api/client';
import type { JournalPost } from '../../types/catalog';
import { paths } from '../../routes/paths';
import { getApiErrorMessage } from '../../utils/apiError';
import { SITE } from '../../content/site';
import './ContentPages.css';

export default function JournalPostPage() {
  const { slug = '' } = useParams();
  const [post, setPost] = useState<JournalPost | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    catalogApi
      .journalPost(slug)
      .then((res) => setPost(res.data))
      .catch((err) => setError(getApiErrorMessage(err, 'Post not found')));
  }, [slug]);

  if (error) {
    return (
      <div className="zg-content zg-container">
        <p className="zg-error">{error}</p>
        <Link to={paths.journal}>← Back to journal</Link>
      </div>
    );
  }

  if (!post) return <p className="zg-content zg-container">Loading…</p>;

  const paragraphs = (post.body || post.excerpt || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="zg-content zg-container zg-journal-post">
      <p className="zg-breadcrumb">
        <Link to={paths.home}>Home</Link> / <Link to={paths.journal}>Journal</Link> / {post.title}
      </p>
      <p className="zg-product-card__meta">
        {post.category} · {SITE.name} · {post.date}
      </p>
      <h1>{post.title}</h1>
      {post.image ? (
        <img className="zg-journal-post__cover" src={post.image} alt="" />
      ) : null}
      <div className="zg-journal-post__body">
        {paragraphs.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </div>
      <Link to={paths.journal} className="zg-text-link">
        ← All drop notes
      </Link>
    </article>
  );
}
