import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import styles from './InteractiveKpiValue.module.scss';

/**
 * Format số tiền chi tiết chuẩn VND (VD: 150.000.000 ₫)
 */
export const formatCurrencyFull = (val) => {
  if (val === null || val === undefined || isNaN(val)) return '0 ₫';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
};

/**
 * Format số rút gọn tài chính thông minh:
 * - EN: 10K, 10M, 10B
 * - VI: 10K, 10TR, 10T
 */
export const formatCurrencyCompact = (val, isEn = false) => {
  if (val === null || val === undefined || isNaN(val)) return '0 ₫';
  const num = Number(val);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (abs >= 1_000_000_000) {
    const b = (abs / 1_000_000_000).toFixed(abs % 1_000_000_000 === 0 ? 0 : 1);
    const unit = isEn ? 'B' : 'T';
    return `${sign}${b}${unit} ₫`;
  }
  if (abs >= 1_000_000) {
    const m = (abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1);
    const unit = isEn ? 'M' : 'TR';
    return `${sign}${m}${unit} ₫`;
  }
  if (abs >= 1_000) {
    const k = (abs / 1_000).toFixed(abs % 1_000 === 0 ? 0 : 1);
    return `${sign}${k}K ₫`;
  }
  return formatCurrencyFull(num);
};

/**
 * Format số nguyên rút gọn (VD: 1.2K, 50TR/50M, 10T/10B)
 */
export const formatNumberCompact = (val, isEn = false) => {
  if (val === null || val === undefined || isNaN(val)) return '0';
  const num = Number(val);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';

  if (abs >= 1_000_000_000) {
    const b = (abs / 1_000_000_000).toFixed(abs % 1_000_000_000 === 0 ? 0 : 1);
    const unit = isEn ? 'B' : 'T';
    return `${sign}${b}${unit}`;
  }
  if (abs >= 1_000_000) {
    const m = (abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1);
    const unit = isEn ? 'M' : 'TR';
    return `${sign}${m}${unit}`;
  }
  if (abs >= 1_000) {
    const k = (abs / 1_000).toFixed(abs % 1_000 === 0 ? 0 : 1);
    return `${sign}${k}K`;
  }
  return num.toLocaleString(isEn ? 'en-US' : 'vi-VN');
};

/**
 * InteractiveKpiValue Component:
 * - Hiển thị con số làm tròn thon gọn (Plus Jakarta Sans).
 * - Lia chuột (Hover) -> Hiện Popover con số chi tiết chính xác.
 * - Nhấn (Click) -> Giữ nguyên Popover (không mất khi rời chuột) cho đến khi người dùng click ra ngoài hoặc có action khác.
 * - Bỏ chữ "Đã ghim" theo yêu cầu người dùng, giữ thiết kế tối giản, cao cấp.
 */
export const InteractiveKpiValue = ({
  value,
  isCurrency = true,
  loading = false,
  className = '',
  popoverTitle = null,
  prefix = '',
  suffix = '',
  rawFullValue = null,
  style = {},
  color = null,
  disablePinClick = false
}) => {
  const { isEn } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const wrapperRef = useRef(null);

  const displayPopoverTitle = popoverTitle || (isEn ? 'Exact Details' : 'Chi tiết chính xác');

  // Lắng nghe click bên ngoài để đóng popover đã ghim
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsPinned(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  if (loading) {
    return <span className={`${styles.kpiValue} ${className}`} style={style}>...</span>;
  }

  const compactStr = isCurrency ? formatCurrencyCompact(value, isEn) : formatNumberCompact(value, isEn);
  const fullStr = rawFullValue !== null
    ? rawFullValue
    : (isCurrency ? formatCurrencyFull(value) : Number(value || 0).toLocaleString('vi-VN'));
  const showPopover = isPinned || isHovered;

  const mergedStyle = {
    ...style,
    ...(color ? { color } : {})
  };

  return (
    <div
      ref={wrapperRef}
      className={styles.kpiValueWrapper}
      style={color ? { color } : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => {
        if (!disablePinClick) {
          e.stopPropagation();
          setIsPinned(prev => !prev);
        }
      }}
    >
      <span className={`${styles.kpiValue} ${className}`} style={mergedStyle} tabIndex={0}>
        {prefix}{compactStr}{suffix}
      </span>

      {showPopover && (
        <div
          className={`${styles.detailPopover} ${isPinned ? styles.popoverPinned : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.popoverHeader}>
            <span className={styles.popoverDot} />
            <span className={styles.popoverTitle}>{displayPopoverTitle}</span>
          </div>
          <div className={styles.popoverValue}>
            {prefix}{fullStr}{suffix}
          </div>
        </div>
      )}
    </div>
  );
};
