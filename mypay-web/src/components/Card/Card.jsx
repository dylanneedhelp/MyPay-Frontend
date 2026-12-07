import React from 'react';
import clsx from 'clsx';
import styles from './Card.module.scss';

export const Card = ({ children, className, onClick, ...props }) => {
  return (
    <div 
      className={clsx(styles.card, className)} 
      onClick={onClick} 
      {...props}
    >
      {children}
    </div>
  );
};
