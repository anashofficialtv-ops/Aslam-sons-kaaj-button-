import React, { useEffect, useState } from 'react';

interface SmartNumberInputProps {
  value: number;
  onChange: (next: number) => void;
  placeholder?: string;
  allowDecimal?: boolean;
  min?: number;
  max?: number;
  /** Value used when user leaves the field empty on blur (default: 0 so faint placeholder "0" shows) */
  emptyFallback?: number;
  className?: string;
  ariaLabel?: string;
  id?: string;
}

/**
 * Mobile-friendly numeric input where 0 is shown only as a light placeholder,
 * never stuck as an actual leading "0" (e.g. typing 50 never becomes 050),
 * and Backspace can completely clear the field smoothly.
 */
export function SmartNumberInput({
  value,
  onChange,
  placeholder = '0',
  allowDecimal = false,
  min = 0,
  max,
  emptyFallback = 0,
  className = '',
  ariaLabel,
  id,
}: SmartNumberInputProps) {
  const formatInitial = (v: number): string => {
    if (!Number.isFinite(v) || v === 0) return '';
    return String(v);
  };

  const [text, setText] = useState<string>(() => formatInitial(value));
  const [focused, setFocused] = useState(false);

  // Sync external value changes only when the user isn't actively typing
  useEffect(() => {
    if (!focused) {
      setText(formatInitial(value));
    }
  }, [value, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;

    // Strip non-numeric characters
    if (allowDecimal) {
      raw = raw.replace(/[^0-9.]/g, '');
      // Keep only the first decimal point
      const parts = raw.split('.');
      if (parts.length > 2) {
        raw = `${parts[0]}.${parts.slice(1).join('')}`;
      }
    } else {
      raw = raw.replace(/[^0-9]/g, '');
    }

    // Remove stuck leading zeros (e.g. "050" -> "50", "00" -> "")
    if (raw.length > 1 && raw.startsWith('0') && !raw.startsWith('0.')) {
      raw = raw.replace(/^0+/, '');
    } else if (raw === '0' && !allowDecimal) {
      // Typing just "0" into an integer field clears it so 0 stays a clean placeholder
      raw = '';
    }

    setText(raw);

    if (raw === '' || raw === '.') {
      onChange(0);
      return;
    }

    const parsed = allowDecimal ? parseFloat(raw) : parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = max !== undefined ? Math.min(max, parsed) : parsed;
      onChange(clamped);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    // If value is 0 or "0", make sure the box is completely clear right away
    if (text === '0') {
      setText('');
    } else if (text.length > 0) {
      // Select text on focus for effortless replacement on mobile/desktop
      e.currentTarget.select();
    }
  };

  const handleBlur = () => {
    setFocused(false);
    if (text.trim() === '' || text === '.') {
      const fallback = emptyFallback;
      onChange(fallback);
      setText(fallback === 0 ? '' : String(fallback));
      return;
    }
    const parsed = allowDecimal ? parseFloat(text) : parseInt(text, 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
      const fallback = emptyFallback;
      onChange(fallback);
      setText(fallback === 0 ? '' : String(fallback));
      return;
    }
    let finalVal = parsed;
    if (min > 0 && finalVal < min) finalVal = min;
    if (max !== undefined && finalVal > max) finalVal = max;
    onChange(finalVal);
    setText(finalVal === 0 ? '' : String(finalVal));
  };

  return (
    <input
      id={id}
      type="text"
      inputMode={allowDecimal ? 'decimal' : 'numeric'}
      autoComplete="off"
      value={text}
      placeholder={placeholder}
      aria-label={ariaLabel}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onChange={handleChange}
      className={`placeholder:text-slate-400 dark:placeholder:text-slate-500 ${className}`}
    />
  );
}
