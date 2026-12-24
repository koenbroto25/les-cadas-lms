import { useState, type InputHTMLAttributes } from 'react';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export default function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return <span className="password-input-wrap">
    <input {...props} type={visible ? 'text' : 'password'} className={['password-input', props.className].filter(Boolean).join(' ')}/>
    <button
      type="button"
      className="password-input-toggle"
      aria-label={visible ? 'Sembunyikan password' : 'Lihat password'}
      aria-pressed={visible}
      onClick={() => setVisible(value => !value)}
    >{visible ? 'Sembunyikan' : 'Lihat'}</button>
  </span>;
}
