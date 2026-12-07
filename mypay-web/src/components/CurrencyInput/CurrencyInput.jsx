import React from 'react';
import clsx from 'clsx';
import styles from './CurrencyInput.module.scss';

/**
 * Format raw digits into standard Vietnamese thousand-dot currency format
 * Example: "50000000" -> "50.000.000"
 */
export const formatCurrencyDisplay = (raw) => {
  if (raw === '' || raw === null || raw === undefined) return '';
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

/**
 * Parse display formatted currency into raw numeric string
 * Example: "50.000.000" -> "50000000"
 */
export const parseRawCurrency = (display) => {
  if (!display) return '';
  return String(display).replace(/\./g, '').trim();
};

/**
 * Reusable Currency Input Mask component
 * Automatically formats numbers with thousand dots on the fly while dispatching raw integer values
 */
export const CurrencyInput = ({
  name,
  value,
  onChange,
  placeholder,
  disabled = false,
  className,
  suffix = 'VND',
  id,
  autoFocus = false,
  readOnly = false,
  ...rest
}) => {
  const handleChange = (e) => {
    const raw = parseRawCurrency(e.target.value);
    if (raw === '' || /^\d+$/.test(raw)) {
      if (onChange) {
        onChange(name, raw);
      }
    }
  };

  return (
    <div className={styles.inputWrapper}>
      <input
        type="text"
        inputMode="numeric"
        id={id}
        name={name}
        value={formatCurrencyDisplay(value)}
        onChange={handleChange}
        placeholder={placeholder ? formatCurrencyDisplay(placeholder) : ''}
        disabled={disabled}
        readOnly={readOnly}
        autoFocus={autoFocus}
        autoComplete="off"
        className={clsx(
          styles.currencyInput,
          suffix && styles.hasSuffix,
          className
        )}
        {...rest}
      />
      {suffix && <span className={styles.suffixBadge}>{suffix}</span>}
    </div>
  );
};
