import { useEffect, useState, type FormEvent } from 'react';
import { adminApi } from '../../api/admin';
import { authApi } from '../../api/client';
import type { SiteSettings } from '../../types/admin';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../../components/zogone/Button';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi
      .settings()
      .then((res) => setSettings(res.data))
      .catch((err) => zgToast.error(getApiErrorMessage(err, 'Failed to load settings')));
  }, []);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setBusy(true);
    try {
      const { data } = await adminApi.updateSettings(settings);
      setSettings(data);
      zgToast.success('Settings saved');
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Save failed'));
    } finally {
      setBusy(false);
    }
  }

  async function onPassword(e: FormEvent) {
    e.preventDefault();
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      zgToast.success('Password updated');
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Password change failed'));
    }
  }

  if (!settings) return <p className="zg-admin-empty">Loading settings…</p>;

  return (
    <div>
      <header className="zg-admin__top">
        <div>
          <h1>Settings</h1>
          <p>Promo bar, contact details, newsletter, and admin password.</p>
        </div>
      </header>

      <form className="zg-admin-card zg-admin-form" onSubmit={onSave}>
        <h2>Storefront copy</h2>
        <label>
          Promo bar
          <input
            value={settings.promoBar}
            onChange={(e) => setSettings({ ...settings, promoBar: e.target.value })}
          />
        </label>
        <label>
          Newsletter heading
          <input
            value={settings.newsletterHeading}
            onChange={(e) => setSettings({ ...settings, newsletterHeading: e.target.value })}
          />
        </label>
        <label>
          Newsletter text
          <textarea
            value={settings.newsletterText}
            onChange={(e) => setSettings({ ...settings, newsletterText: e.target.value })}
          />
        </label>
        <label>
          Contact email
          <input
            type="email"
            value={settings.contactEmail}
            onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
          />
        </label>
        <label>
          Contact phone
          <input
            value={settings.contactPhone}
            onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
          />
        </label>
        <label>
          Store note
          <input
            value={settings.storeNote}
            onChange={(e) => setSettings({ ...settings, storeNote: e.target.value })}
          />
        </label>
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save settings'}
        </Button>
      </form>

      <form className="zg-admin-card zg-admin-form" onSubmit={onPassword}>
        <h2>Admin password</h2>
        <label>
          Current password
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </label>
        <label>
          New password
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </label>
        <Button type="submit">Update password</Button>
      </form>
    </div>
  );
}
