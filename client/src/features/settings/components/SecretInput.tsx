import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface SecretInputProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

export function SecretInput({
  id,
  label,
  icon,
  value,
  placeholder,
  onChange,
}: SecretInputProps) {
  const [show, setShow] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-button text-ink-muted flex items-center gap-2">
        {icon}
        {label}
      </label>
      <div className="relative flex items-center w-full">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-surface-2 border border-hairline text-ink placeholder:text-ink-tertiary rounded-md px-3.5 py-2 pr-10 text-body outline-none focus:border-primary-focus focus:ring-1 focus:ring-primary-focus transition-colors font-mono text-body-sm"
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-3 text-ink-subtle hover:text-ink focus:outline-none cursor-pointer"
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}
