import React, { useState } from 'react';
import { X, AlertTriangle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '../../../context/LanguageContext';
import styles from './ConfirmSettingModal.module.scss';

export const ConfirmSettingModal = ({
  isOpen,
  onClose,
  modifiedItems,
  onConfirm,
  saving
}) => {
  const { isEn } = useLanguage();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const REASON_PRESETS = isEn ? [
    'Adjust parameter in compliance with Executive Risk Committee resolution',
    'Periodic interest rate & fee schedule calibration',
    'Enhance wallet risk thresholds according to SBV regulatory standards',
    'Emergency safety buffer update for system liquidity funds'
  ] : [
    'Điều chỉnh tham số theo Nghị quyết Hội đồng Quản trị & Ban Quản lý Rủi ro',
    'Cập nhật định kỳ biểu phí & chính sách tỷ lệ phạt quá hạn',
    'Nâng cao ngưỡng hạn mức ví theo tiêu chuẩn kiểm soát NHNN',
    'Thiết lập ngưỡng đệm an toàn thanh khoản cho các Quỹ hệ thống'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError(
        isEn
          ? 'Please enter an audit reason to record in the Admin Audit Trail'
          : 'Vui lòng nhập lý do điều chỉnh cấu hình để lưu vào Nhật ký kiểm toán (Audit Trail)'
      );
      return;
    }
    setError('');
    onConfirm(reason.trim());
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerTitleWrapper}>
            <div className={styles.iconBox}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3 className={styles.title}>
                {isEn ? 'Confirm System Configuration Changes' : 'Xác Nhận Thay Đổi Cấu Hình Hệ Thống'}
              </h3>
              <p className={styles.subtitle}>
                {isEn
                  ? 'Review parameter diff before real-time synchronization across microservices'
                  : 'Kiểm tra biến động tham số trước khi đồng bộ toàn hệ thống'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Đóng'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div className={styles.body}>
            <div className={styles.warningBanner}>
              <AlertTriangle size={18} />
              <div>
                <strong>{isEn ? 'Critical Notice:' : 'Lưu ý quan trọng:'}</strong>{' '}
                {isEn
                  ? 'Changes will be saved directly into PostgreSQL database and immediately evict Redis cache, actively affecting all customer transactions in real-time.'
                  : 'Các thay đổi sẽ được cập nhật trực tiếp vào cơ sở dữ liệu và làm mới Redis cache tức thời, ảnh hưởng ngay lập tức đến toàn bộ giao dịch của khách hàng.'}
              </div>
            </div>

            <div className={styles.sectionLabel}>
              {isEn
                ? `Modified Parameters (${modifiedItems.length})`
                : `Danh sách tham số thay đổi (${modifiedItems.length})`}
            </div>

            <div className={styles.diffList}>
              {modifiedItems.map((item) => (
                <div key={item.key} className={styles.diffItem}>
                  <span className={styles.diffName}>{item.displayName || item.key}</span>
                  <div className={styles.diffValues}>
                    <span className={styles.oldVal}>
                      {item.oldValue || (isEn ? 'Empty' : 'Trống')}
                    </span>
                    <ArrowRight size={14} className={styles.arrow} />
                    <span className={styles.newVal}>{item.newValue}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Presets */}
            <div className={styles.presetGroup}>
              <span className={styles.presetLabel}>
                <Sparkles size={13} /> {isEn ? 'Quick Justifications:' : 'Gợi ý lý do nhanh:'}
              </span>
              <div className={styles.presetChips}>
                {REASON_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={styles.presetChip}
                    onClick={() => {
                      setReason(p);
                      setError('');
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Lý do kiểm toán */}
            <div className={styles.reasonGroup}>
              <label className={styles.reasonLabel}>
                {isEn ? 'Audit Justification / Change Rationale' : 'Căn cứ / Lý do điều chỉnh cấu hình'}{' '}
                <span>*</span>
              </label>
              <textarea
                className={clsx(styles.reasonTextarea, error && styles.inputError)}
                placeholder={
                  isEn
                    ? 'E.g., Adjusted wallet limit in compliance with Resolution No. 08/2026/NQ-HDQT and updated risk appetite...'
                    : 'Ví dụ: Điều chỉnh hạn mức ví theo Nghị quyết số 08/2026/NQ-HĐQT và chính sách quản trị rủi ro mới...'
                }
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (error) setError('');
                }}
                disabled={saving}
                autoFocus
              />
              {error && <p className={styles.errorMessage}>{error}</p>}
            </div>
          </div>

          {/* Footer */}
          <div className={styles.footer}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={saving}
            >
              {isEn ? 'Cancel' : 'Hủy bỏ'}
            </button>
            <button
              type="submit"
              className={styles.confirmBtn}
              disabled={saving}
            >
              {saving
                ? (isEn ? 'Updating...' : 'Đang cập nhật...')
                : (isEn ? 'Confirm & Save Changes' : 'Xác nhận lưu thay đổi')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
