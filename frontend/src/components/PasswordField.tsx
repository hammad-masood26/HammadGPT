import { useState, type ChangeEventHandler } from "react";

type PasswordFieldProps = {
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  autoComplete: "current-password" | "new-password";
};

export function PasswordField({ value, onChange, autoComplete }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const action = visible ? "Hide password" : "Show password";

  return (
    <div className="auth-field">
      <label htmlFor="password">Password</label>
      <div className="auth-password">
        <input id="password" name="password" type={visible ? "text" : "password"}
          autoComplete={autoComplete} autoCapitalize="none" spellCheck={false}
          placeholder="Password" value={value} onChange={onChange} required />
        <button type="button" className="auth-password-toggle" aria-label={action} title={action}
          aria-controls="password" onClick={() => setVisible(v => !v)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="m3 3 18 18" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
