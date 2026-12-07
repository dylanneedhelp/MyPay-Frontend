import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../../components/Button/Button';
import styles from './EkycDetailModal.module.scss';
import api from '../../config/axios';
import { useLanguage } from '../../context/LanguageContext';

export const EkycDetailModal = ({ kycData, onClose, onVerifySuccess }) => {
  const { isEn } = useLanguage();
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!kycData) return null;

  const handleVerify = async (isApproved) => {
    if (!isApproved && !rejectionReason.trim()) {
      alert(isEn ? 'Please enter a rejection reason.' : 'Vui lòng nhập lý do từ chối (Rejection Reason)');
      return;
    }

    try {
      setLoading(true);
      await api.put(`/admin/kyc/${kycData.id}/verify`, null, {
        params: {
          isApproved,
          rejectionReason: isApproved ? '' : rejectionReason
        }
      });
      alert(isEn ? `eKYC successfully ${isApproved ? 'approved' : 'rejected'}!` : `Đã ${isApproved ? 'duyệt' : 'từ chối'} eKYC thành công!`);
      onVerifySuccess();
    } catch (error) {
      console.error('Failed to verify KYC:', error);
      alert(isEn ? 'Error verifying eKYC.' : 'Lỗi khi duyệt eKYC.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{isEn ? 'eKYC Verification Details' : 'Chi tiết eKYC'}</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={24} /></button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.label}>{isEn ? 'KYC ID' : 'Mã KYC (ID)'}</span>
              <span className={styles.value}>{kycData.id}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>{isEn ? 'National ID (CCCD)' : 'Số CMND/CCCD'}</span>
              <span className={styles.value}>{kycData.idCardNumber}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>{isEn ? 'Status' : 'Trạng thái'}</span>
              <span className={styles.value}>{kycData.status}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>{isEn ? 'Submitted At' : 'Ngày tạo'}</span>
              <span className={styles.value}>{new Date(kycData.submitAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN')}</span>
            </div>
          </div>

          <div className={styles.imageSection}>
            <h3>{isEn ? 'Documents & Biometric Video' : 'Hình ảnh & Video'}</h3>
            <div className={styles.imagesContainer}>
              <div className={styles.imageWrapper}>
                <span>{isEn ? 'National ID Front' : 'Mặt trước CMND/CCCD'}</span>
                {kycData.frontImageUrl ? <img src={kycData.frontImageUrl} alt={isEn ? "Front" : "Mặt trước"} /> : <div>{isEn ? 'No image' : 'Không có ảnh'}</div>}
              </div>
              <div className={styles.imageWrapper}>
                <span>{isEn ? 'National ID Back' : 'Mặt sau CMND/CCCD'}</span>
                {kycData.backImageUrl ? <img src={kycData.backImageUrl} alt={isEn ? "Back" : "Mặt sau"} /> : <div>{isEn ? 'No image' : 'Không có ảnh'}</div>}
              </div>
              <div className={styles.imageWrapper}>
                <span>{isEn ? 'Facial Biometric Video' : 'Video khuôn mặt'}</span>
                {kycData.faceVideoUrl ? (
                  <video src={kycData.faceVideoUrl} controls />
                ) : <div>{isEn ? 'No video' : 'Không có video'}</div>}
              </div>
            </div>
          </div>

          <div className={styles.actionSection}>
            <textarea
              className={styles.rejectInput}
              placeholder={isEn ? "Enter rejection reason (required if rejecting)..." : "Nhập lý do từ chối (bắt buộc nếu từ chối)..."}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              disabled={loading}
            />
            <div className={styles.buttons}>
              <Button
                variant="secondary"
                className={styles.rejectBtn}
                onClick={() => handleVerify(false)}
                disabled={loading}
              >
                {isEn ? 'Reject' : 'Reject (Từ chối)'}
              </Button>
              <Button
                className={styles.approveBtn}
                onClick={() => handleVerify(true)}
                disabled={loading}
              >
                {isEn ? 'Approve eKYC' : 'Approve (Duyệt)'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
