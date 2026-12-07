import React, { useState } from 'react';
import { X, Lock, Unlock, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useLanguage } from '../../context/LanguageContext';
import styles from './CustomerLockModal.module.scss';

export const CustomerLockModal = ({ customer, onClose, onSuccess }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  if (!customer) return null;

  const isCurrentlyLocked = Boolean(
    customer.isLocked === true ||
    customer.locked === true ||
    customer.accountStatus === 'LOCKED' ||
    customer.accountStatus === 'BANNED'
  );
  const actionText = isCurrentlyLocked 
    ? (isEn ? 'Unlock' : 'Mở Khóa') 
    : (isEn ? 'Lock' : 'Khóa');

  const LOCK_REASONS = isEn ? [
    'Long-term overdue high-risk bad debt group 5 (CIC)',
    'Suspected fraudulent eKYC documents / Forged citizen ID',
    'Unusual transaction pattern detected / AML alert',
    'Statutory request from regulatory / law enforcement authorities'
  ] : [
    'Nợ xấu nhóm 5 quá hạn dài ngày (CIC)',
    'Nghi vấn gian lận thông tin eKYC / CCCD giả mạo',
    'Phát hiện giao dịch bất thường / Cảnh báo rửa tiền',
    'Yêu cầu từ cơ quan chức năng hoặc điều tra'
  ];

  const UNLOCK_REASONS = isEn ? [
    'Customer has fully settled bad debts and collateral released',
    'Supplementary eKYC identity dossier successfully verified',
    'Transaction risk concerns clarified and resolved'
  ] : [
    'Khách hàng đã hoàn tất tất toán nợ xấu và giải tỏa tài sản',
    'Đã xác thực thành công hồ sơ eKYC bổ sung',
    'Đã giải tỏa nghi vấn rủi ro giao dịch'
  ];

  const presets = isCurrentlyLocked ? UNLOCK_REASONS : LOCK_REASONS;

  const [selectedReason, setSelectedReason] = useState(presets[0]);
  const [customNote, setCustomNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const customerName = customer.fullName || customer.username || (isEn ? 'Customer' : 'Khách hàng');

  const handleConfirmToggle = async () => {
    const finalReason = customNote.trim() ? `${selectedReason} - ${customNote.trim()}` : selectedReason;

    try {
      setLoading(true);
      setError(null);
      const res = await api.put(API_ENDPOINTS.CUSTOMER_TOGGLE_LOCK(customer.accountId), {
        reason: finalReason,
        targetLocked: !isCurrentlyLocked
      });

      if (res.data?.code === 200) {
        if (onSuccess) {
          onSuccess(res.data.data); // new locked status (boolean)
        }
        onClose();
      } else {
        setError(res.data?.message || (isEn ? 'An error occurred while performing this action.' : 'Có lỗi xảy ra khi thực hiện thao tác.'));
      }
    } catch (err) {
      console.error('Lỗi khóa/mở khóa tài khoản:', err);
      setError(err.response?.data?.message || (isEn ? 'Operation failed, please try again.' : 'Thao tác thất bại, vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleBox}>
            <div className={isCurrentlyLocked ? styles.iconCircleUnlock : styles.iconCircleLock}>
              {isCurrentlyLocked ? <Unlock size={22} /> : <Lock size={22} />}
            </div>
            <div>
              <h2>{isEn ? `Confirm Account ${actionText}` : `Xác Nhận ${actionText} Tài Khoản Khách Hàng`}</h2>
              <p className={styles.subtitle}>
                {isEn ? 'Customer:' : 'Khách hàng:'} <strong>{customerName}</strong>
              </p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={loading} title={isEn ? 'Close' : 'Đóng'}>
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className={styles.modalBody}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          {/* 1. TÓM TẮT KHÁCH HÀNG */}
          <div className={styles.summaryCard}>
            <div className={styles.summaryRow}>
              <span className={styles.sLabel}>{isEn ? 'Full Name:' : 'Họ và tên:'}</span>
              <span className={styles.sValue}>{customerName}</span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.sLabel}>{isEn ? 'Account ID:' : 'Mã tài khoản (Account ID):'}</span>
              <span className={styles.sValue}>{customer.accountId}</span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.sLabel}>{isEn ? 'Current Account Status:' : 'Trạng thái tài khoản hiện tại:'}</span>
              <span className={styles.sValue} style={{ color: isCurrentlyLocked ? '#ef4444' : '#10b981' }}>
                {isCurrentlyLocked 
                  ? (isEn ? '🔒 CURRENTLY LOCKED' : '🔒 ĐANG BỊ KHÓA') 
                  : (isEn ? '🟢 ACTIVE' : '🟢 ĐANG HOẠT ĐỘNG')}
              </span>
            </div>
          </div>

          {/* 2. CHỌN LÝ DO */}
          <div>
            <div className={styles.chipsLabel} style={{ marginBottom: 8 }}>
              {isEn ? `Select audit-standard ${actionText.toLowerCase()} justification (*):` : `Chọn lý do ${actionText.toLowerCase()} chuẩn kiểm toán (*):`}
            </div>
            <div className={styles.chipsGrid}>
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`${styles.chipBtn} ${selectedReason === preset ? styles.chipBtnActive : ''}`}
                  onClick={() => setSelectedReason(preset)}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className={styles.chipsLabel} style={{ marginBottom: 6 }}>
              {isEn ? 'Supplementary audit notes (optional):' : 'Ghi chú bổ sung (tùy chọn):'}
            </div>
            <textarea
              className={styles.reasonInput}
              placeholder={isEn ? `Enter detailed legal or audit grounds to ${actionText.toLowerCase()} account...` : `Nhập chi tiết căn cứ ${actionText.toLowerCase()} tài khoản...`}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              disabled={loading}
            />
          </div>

          {/* 3. CẢNH BÁO QUẢN TRỊ */}
          {!isCurrentlyLocked ? (
            <div className={styles.warningBoxDanger}>
              <AlertTriangle size={18} />
              <div>
                <strong>{isEn ? 'Account Lockout Advisory:' : 'Cảnh báo khóa tài khoản:'}</strong>{' '}
                {isEn 
                  ? 'The user will immediately have active sessions revoked, MyPay Wallet disabled, and all credit applications blocked. This action is permanently timestamped in the administrative audit trail.'
                  : 'Người dùng sẽ bị thu hồi phiên đăng nhập ngay lập tức, vô hiệu hóa Ví MyPay và bị chặn toàn bộ quyền nộp hồ sơ vay vốn. Thao tác này được lưu vết vào Nhật ký kiểm toán quản trị.'}
              </div>
            </div>
          ) : (
            <div className={styles.warningBoxSafe}>
              <ShieldCheck size={18} />
              <div>
                <strong>{isEn ? 'Account Restoration Notice:' : 'Xác nhận mở khóa:'}</strong>{' '}
                {isEn 
                  ? 'Customer account will be reactivated to ACTIVE status. The user will be able to log in to the Mobile App and transact normally.'
                  : 'Tài khoản khách hàng sẽ được kích hoạt trở lại trạng thái ACTIVE. Người dùng có thể đăng nhập ứng dụng Mobile và sử dụng các dịch vụ tài chính bình thường.'}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className={styles.modalFooter}>
          <button className={styles.cancelBtn} onClick={onClose} disabled={loading}>
            {isEn ? 'Cancel' : 'Hủy Bỏ'}
          </button>
          <button
            className={isCurrentlyLocked ? styles.unlockConfirmBtn : styles.lockConfirmBtn}
            onClick={handleConfirmToggle}
            disabled={loading}
          >
            {loading ? (
              <>
                <RefreshCw size={16} className={styles.spinning} />
                <span>{isEn ? 'Processing...' : 'Đang xử lý...'}</span>
              </>
            ) : isCurrentlyLocked ? (
              <>
                <Unlock size={16} />
                <span>{isEn ? 'Confirm Account Unlock' : 'Xác Nhận Mở Khóa Tài Khoản'}</span>
              </>
            ) : (
              <>
                <Lock size={16} />
                <span>{isEn ? 'Confirm Account Lock' : 'Xác Nhận Khóa Tài Khoản'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
