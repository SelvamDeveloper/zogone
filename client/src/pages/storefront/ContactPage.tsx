import { useState, type FormEvent } from 'react';
import Input from '../../components/zogone/Input';
import Button from '../../components/zogone/Button';
import { zgToast } from '../../utils/toast';
import { CONTACT } from '../../content/site';
import './ContentPages.css';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    zgToast.success('Message sent');
    setForm({ name: '', email: '', subject: '', message: '' });
  }

  return (
    <div className="zg-content zg-container">
      <p className="zg-breadcrumb">Home / Contact</p>
      <h1>Contact</h1>
      <p>{CONTACT.mapHint}</p>

      <div className="zg-contact-grid">
        <div className="zg-contact-cards">
          <div>
            <h2>OUR STORE</h2>
            <p>{CONTACT.store}</p>
          </div>
          <div>
            <h2>CONTACT INFO</h2>
            <p>Telephone: {CONTACT.telephone}</p>
            <p>
              E-mail: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </p>
          </div>
          <div>
            <h2>BUSNESS HOURS</h2>
            <p>{CONTACT.hours}</p>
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
          <Button type="submit">Send message</Button>
        </form>
      </div>
    </div>
  );
}
