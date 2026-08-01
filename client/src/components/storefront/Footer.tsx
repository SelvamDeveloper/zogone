import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { paths } from '../../routes/paths';
import Input from '../zogone/Input';
import Button from '../zogone/Button';
import { zgToast } from '../../utils/toast';
import { ASSETS, JOURNAL, SITE } from '../../content/site';
import { catalogApi } from '../../api/client';
import type { JournalPost } from '../../types/catalog';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import './Footer.css';

export default function Footer() {
  const settings = useSiteSettings();
  const [email, setEmail] = useState('');
  const [posts, setPosts] = useState<JournalPost[]>(JOURNAL.slice(0, 2));

  useEffect(() => {
    catalogApi
      .journal()
      .then((res) => {
        if (res.data?.length) setPosts(res.data.slice(0, 2));
      })
      .catch(() => {
        /* keep fallback */
      });
  }, []);

  function onSubscribe(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      zgToast.error('Enter your email address');
      return;
    }
    zgToast.success('Subscribed');
    setEmail('');
  }

  return (
    <footer className="zg-footer">
      <div className="zg-footer__newsletter zg-container">
        <div>
          <h2 className="zg-footer__heading">{settings.newsletterHeading}</h2>
          <p>{settings.newsletterText}</p>
        </div>
        <form className="zg-footer__form" onSubmit={onSubscribe}>
          <Input
            type="email"
            name="newsletter"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Email address"
            required
          />
          <Button type="submit">Subscribe</Button>
        </form>
      </div>

      <div className="zg-footer__grid zg-container">
        <div>
          <Link to={paths.home} className="zg-footer__brand">
            <img src={ASSETS.logoFooter} alt="ZOGONE" height={45} />
          </Link>
          <h3>About Zogone</h3>
          <ul>
            <li>
              <Link to={paths.about}>About Us</Link>
            </li>
            <li>
              <Link to={paths.journal}>Journal</Link>
            </li>
            <li>
              <Link to={paths.trackOrder}>Order Tracking</Link>
            </li>
            <li>
              <Link to={paths.wishlist}>Wishlist</Link>
            </li>
            <li>
              <a href="https://zogone.com/press-releases/">Press Releases</a>
            </li>
            <li>
              <a href="https://zogone.com/store-location/">Store Location</a>
            </li>
            <li>
              <Link to={paths.contact}>Contact</Link>
            </li>
          </ul>
        </div>
        <div>
          <h3>Our Company</h3>
          <ul>
            <li>
              <Link to={paths.shipping}>Shipping Policy</Link>
            </li>
            <li>
              <Link to={paths.returns}>Return Policy</Link>
            </li>
            <li>
              <Link to={paths.privacy}>Privacy Policy</Link>
            </li>
            <li>
              <Link to={paths.faq}>FAQ</Link>
            </li>
          </ul>
        </div>
        <div>
          <h3>Need Help?</h3>
          <ul>
            <li>
              Phone: <a href={`tel:${settings.contactPhone}`}>{settings.contactPhone}</a>
            </li>
            <li>
              Email:{' '}
              <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
            </li>
            <li>
              Website:{' '}
              <a href={`https://${SITE.website}`} target="_blank" rel="noreferrer">
                {SITE.website}
              </a>
            </li>
          </ul>
          <h3 style={{ marginTop: 24 }}>Follow Us</h3>
          <ul className="zg-footer__social">
            <li>
              <a href={SITE.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            </li>
            <li>
              <a href={SITE.twitter} target="_blank" rel="noreferrer">
                Twitter
              </a>
            </li>
            <li>
              <a href={SITE.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={SITE.pinterest} target="_blank" rel="noreferrer">
                Pinterest
              </a>
            </li>
            <li>
              <a href={SITE.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a href={SITE.youtube} target="_blank" rel="noreferrer">
                Youtube
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3>Recent Posts</h3>
          <ul className="zg-footer__posts">
            {posts.map((post) => (
              <li key={post.id}>
                <Link to={paths.journalPost(post.slug)}>
                  <strong>{post.title}</strong>
                  <span>{post.date}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="zg-footer__legal zg-container">
        <p>{SITE.copyright}</p>
        <img src={ASSETS.payment} alt="Payment logo" height={22} />
      </div>
    </footer>
  );
}
