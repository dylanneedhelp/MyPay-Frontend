import React, { useState } from 'react';
import { X, QrCode, Zap, CheckCircle } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useLanguage } from '../../context/LanguageContext';
import styles from './QrScannerModal.module.scss';

export const QrScannerModal = ({ onClose, onSuccess }) => {
  const { t, isEn } = useLanguage();
  const [qrTokenInput, setQrTokenInput] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successResult, setSuccessResult] = useState(null);

  // Quick action: Fetch currently active office QR code and scan it directly
  const handleQuickScanActiveQr = async () => {
    try {
      setLoading(true);
      setError(null);
      // 1. Get current active token from Kiosk
      const qrRes = await api.get(API_ENDPOINTS.ATTENDANCE.DAILY_QR);
      const activeToken = qrRes.data?.data?.qrToken;
      if (!activeToken) {
        throw new Error(t('qrScannerModal.errorNotFound', 'Không tìm thấy mã QR đang chiếu tại sảnh văn phòng.'));
      }

      // 2. Scan it with employee identity
      const scanRes = await api.post(API_ENDPOINTS.ATTENDANCE.SCAN_DYNAMIC_QR, {
        qrToken: activeToken,
        note: note || (isEn ? 'Direct scan via reception Kiosk' : 'Quét mã QR qua trạm Kiosk văn phòng')
      });

      if (scanRes.data?.code === 200) {
        setSuccessResult(scanRes.data.data);
        setTimeout(() => {
          if (onSuccess) onSuccess();
        }, 1500);
      }
    } catch (err) {
      console.error('Lỗi quét mã QR:', err);
      setError(err.response?.data?.message || err.message || t('qrScannerModal.errorDefault', 'Quét mã QR thất bại.'));
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!qrTokenInput.trim()) {
      setError(t('qrScannerModal.errorEmptyToken', 'Vui lòng nhập hoặc dán chuỗi mã QR.'));
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const scanRes = await api.post(API_ENDPOINTS.ATTENDANCE.SCAN_DYNAMIC_QR, {
        qrToken: qrTokenInput.trim(),
        note: note || (isEn ? 'Office attendance QR scan' : 'Quét mã QR văn phòng')
      });

      if (scanRes.data?.code === 200) {
        setSuccessResult(scanRes.data.data);
        setTimeout(() => {
          if (onSuccess) onSuccess();
        }, 1500);
      }
    } catch (err) {
      console.error('Lỗi quét mã QR:', err);
      setError(err.response?.data?.message || t('qrScannerModal.errorDefault', 'Mã QR không hợp lệ hoặc đã hết hạn.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.titleWithIcon}>
            <QrCode className={styles.headerIcon} size={20} />
            <h2>{t('qrScannerModal.title', 'Quét Mã QR Văn Phòng Điểm Danh')}</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {error && <div className={styles.errorMessage}>{error}</div>}

        {successResult ? (
          <div className={styles.successBox}>
            <CheckCircle size={48} className={styles.successIcon} />
            <h3>{t('qrScannerModal.successTitle', 'Ghi Nhận Chấm Công Thành Công!')}</h3>
            <p className={styles.empName}>{successResult.employeeName}</p>
            <div className={styles.resultDetails}>
              <div>
                {t('qrScannerModal.statusLabel', 'Trạng thái:')}{' '}
                <strong>
                  {successResult.status === 'ON_TIME'
                    ? t('qrScannerModal.onTime', 'Đúng giờ')
                    : (successResult.status === 'LATE' ? t('qrScannerModal.late', 'Đi muộn') : successResult.status)}
                </strong>
              </div>
              <div>
                {t('qrScannerModal.workHoursLabel', 'Tổng giờ làm hôm nay:')}{' '}
                <strong>{successResult.workHours} {t('qrScannerModal.hours', 'giờ')}</strong>
              </div>
              {successResult.punches && (
                <div>
                  {t('qrScannerModal.sessionsLabel', 'Số phiên trong ngày:')}{' '}
                  <strong>{successResult.punches.length} {t('qrScannerModal.sessionsCount', 'lượt In/Out')}</strong>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className={styles.modalBody}>
            {/* 1-CLICK QUICK SCAN BUTTON */}
            <div className={styles.quickScanCard}>
              <div className={styles.quickScanDesc}>
                <strong>{t('qrScannerModal.standingPrompt', 'Đang đứng trước màn hình Kiosk sảnh văn phòng?')}</strong>
                <p>{t('qrScannerModal.standingDesc', 'Hệ thống sẽ kết nối trực tiếp với mã QR đang hiển thị trên máy sảnh và xác thực ngay lập tức.')}</p>
              </div>
              <button
                type="button"
                className={styles.quickScanBtn}
                onClick={handleQuickScanActiveQr}
                disabled={loading}
              >
                <Zap size={18} />
                <span>{loading ? t('qrScannerModal.verifying', 'Đang xác thực mã...') : t('qrScannerModal.quickScanBtn', '⚡ Quét Ngay Mã Kiosk Hiện Tại')}</span>
              </button>
            </div>

            <div className={styles.divider}>
              <span>{t('qrScannerModal.orManual', 'Hoặc nhập mã QR thủ công')}</span>
            </div>

            <form onSubmit={handleManualSubmit} className={styles.manualForm}>
              <div className={styles.formGroup}>
                <label>{t('qrScannerModal.tokenLabel', 'Chuỗi mã QR (Decode token)')}</label>
                <input
                  type="text"
                  placeholder={t('qrScannerModal.tokenPlaceholder', 'Ví dụ: MYPAY:ATTENDANCE:2026-09-08:...')}
                  value={qrTokenInput}
                  onChange={(e) => setQrTokenInput(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label>{t('qrScannerModal.noteLabel', 'Ghi chú (Tùy chọn: ra ngoài gặp khách, đi ăn trưa...)')}</label>
                <input
                  type="text"
                  placeholder={t('qrScannerModal.notePlaceholder', 'Nhập ghi chú phiên chấm công...')}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={loading}>
                  {t('qrScannerModal.closeBtn', 'Đóng')}
                </button>
                <button type="submit" className={styles.submitBtn} disabled={loading}>
                  {loading ? t('qrScannerModal.submitting', 'Đang gửi...') : t('qrScannerModal.submitBtn', 'Xác Nhận')}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

