import { useRef, useState } from 'react';
import { adminApi } from '../../api/admin';
import { getApiErrorMessage } from '../../utils/apiError';
import { zgToast } from '../../utils/toast';
import Button from '../zogone/Button';

type Props = {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  required?: boolean;
};

export default function ImageUploadField({
  label = 'Image',
  value,
  onChange,
  required,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      const data = await adminApi.uploadImage(file);
      onChange(data.url);
      zgToast.success('Image uploaded');
    } catch (err) {
      zgToast.error(getApiErrorMessage(err, 'Upload failed'));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="zg-admin-upload">
      <span className="zg-admin-upload__label">{label}</span>
      {value ? (
        <div className="zg-admin-upload__preview">
          <img src={value} alt="" />
        </div>
      ) : null}
      <div className="zg-admin-upload__row">
        <input
          type="url"
          required={required}
          placeholder="Image URL or upload a file"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
          hidden
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <Button type="button" variant="ghost" disabled={busy} onClick={() => inputRef.current?.click()}>
          {busy ? 'Uploading…' : 'Upload'}
        </Button>
      </div>
    </div>
  );
}
