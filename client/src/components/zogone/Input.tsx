import type { InputHTMLAttributes } from 'react';
import './Input.css';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export default function Input({ label, error, id, className = '', ...rest }: Props) {
  const inputId = id || rest.name;
  return (
    <label className={`zg-field ${className}`.trim()} htmlFor={inputId}>
      {label ? <span className="zg-field__label">{label}</span> : null}
      <input id={inputId} className={`zg-input${error ? ' zg-input--error' : ''}`} {...rest} />
      {error ? <span className="zg-field__error">{error}</span> : null}
    </label>
  );
}
