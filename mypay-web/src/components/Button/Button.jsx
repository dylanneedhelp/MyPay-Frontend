import React from 'react';
import clsx from 'clsx';
import styles from './Button.module.scss';

export const Button = ({ 
  children, 
  variant = 'primary', 
  className, 
  type = 'button',
  disabled = false,
  onClick,
  icon,
  ...props 
}) => {
  return (
    <button
      type={type}
      className={clsx(styles.button, styles[variant], className)}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </button>
  );
};
