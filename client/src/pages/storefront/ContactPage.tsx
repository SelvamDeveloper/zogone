import { useState, type FormEvent } from 'react';
import Input from '../../components/zogone/Input';
import Button from '../../components/zogone/Button';
import { contactApi } from '../../api/client';
import { useSiteSettings } from '../../hooks/useSiteSettings';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import './ContentPages.css';

export default function ContactPage() {
  const settings = useSiteSettings();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await contactApi.submit(form);
      zgToast.success('Message sent — we will get back to you soon.');
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Could not send message. Try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="zg-content zg-container">
      <p className="zg-breadcrumb">Home / Contact</p>
      <h1>Contact</h1>
      <p>{settings.contactMapHint}</p>

      <div className="zg-contact-grid">
        <div className="zg-contact-cards">
          <div>
            <h2>OUR STORE</h2>
            <p>{settings.contactStore || settings.storeNote}</p>
          </div>
          <div>
            <h2>CONTACT INFO</h2>
            <p>Telephone: {settings.contactPhone}</p>
            <p>
              E-mail:{' '}
              <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
            </p>
          </div>
          <div>
            <h2>BUSNESS HOURS</h2>
            <p>{settings.contactHours}</p>
          </div>
        </div>

        <form className="zg-form" onSubmit={onSubmit}>
          <h2>Have an question? Contact us!</h2>
          <Input
            label="Your name"
            name="name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Input
            label="Your email"
            type="email"
            name="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Subject"
            name="subject"
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <label className="zg-field">
            <span className="zg-field__label">Your message (optional)</span>
            <textarea
              className="zg-textarea"
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </label>
          <Button type="submit" disabled={busy}>
            {busy ? 'Sending…' : 'Send message'}
          </Button>
        </form>
      </div>
    </div>
  );
}
