import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogApi } from '../../api/client';
import type { JournalPost } from '../../types/catalog';
import { paths } from '../../routes/paths';
import { getApiErrorMessage } from '../../utils/apiError';
import { SITE } from '../../content/site';
import './ContentPages.css';

export default function JournalPage() {
  const [posts, setPosts] = useState<JournalPost[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    catalogApi
      .journal()
      .then((res) => setPosts(res.data))
      .catch((err) => setError(getApiErrorMessage(err, 'Unable to load journal')));
  }, []);

  return (
    <div className="zg-content zg-container">
      <p className="zg-breadcrumb">Home / Journal</p>
      <h1>Drop notes</h1>
      <p>Craft, materials, and the lore behind each release.</p>
      {error ? <p className="zg-error">{error}</p> : null}
      <div className="zg-journal-grid" style={{ marginTop: 32 }}>
        {posts.map((post) => (
          <article key={post.id} className="zg-journal-card">
            <Link to={paths.journalPost(post.slug)}>
              <img src={post.image} alt="" loading="lazy" />
            </Link>
            <p className="zg-product-card__meta">
              {post.category} · {SITE.name} · {post.date}
            </p>
            <h3>
              <Link to={paths.journalPost(post.slug)}>{post.title}</Link>
            </h3>
            <p>{post.excerpt}</p>
            <Link to={paths.journalPost(post.slug)} className="zg-journal-card__link">
              Continue Reading
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
