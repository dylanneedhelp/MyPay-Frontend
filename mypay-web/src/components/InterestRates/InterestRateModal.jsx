import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import styles from './InterestRateModal.module.scss';

export const InterestRateModal = ({ rateData, onClose, onSuccess }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const isEditing = !!rateData;
  const { token } = useAuth();

  const [formData, setFormData] = useState({
    interestRate: '',
    maxDuration: '',
    maxAmount: '',
    active: true
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditing && rateData) {
      setFormData({
        interestRate: rateData.interestRate || '',
        maxDuration: rateData.maxDuration || '',
        maxAmount: rateData.maxAmount || '',
        active: rateData.active !== undefined ? rateData.active : true
      });
    }
  }, [rateData, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = isEditing
        ? API_ENDPOINTS.ADMIN_INTEREST_RATE_BY_ID(rateData.id)
        : API_ENDPOINTS.ADMIN_INTEREST_RATES;

      const method = isEditing ? 'put' : 'post';

      const payload = {
        ...formData,
        interestRate: parseFloat(formData.interestRate),
        maxDuration: parseInt(formData.maxDuration),
        maxAmount: parseFloat(formData.maxAmount)
      };

      await api({
        method,
        url: endpoint,
        data: payload
      });

      onSuccess();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || (isEn ? 'An error occurred. Please try again.' : 'Có lỗi xảy ra. Vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>{isEditing ? (isEn ? 'Update Interest Rate Tier' : 'Cập Nhật Gói Lãi Suất') : (isEn ? 'Add New Interest Rate Tier' : 'Thêm Gói Lãi Suất Mới')}</h2>
          <button className={styles.closeBtn} onClick={onClose} title={isEn ? 'Close' : 'Đóng'}>
            <X size={20} />
          </button>
        </div>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>{isEn ? 'Interest Rate (%/yr) *' : 'Lãi Suất (%/năm) *'}</label>
            <input
              type="number"
              step="0.01"
              name="interestRate"
              value={formData.interestRate}
              onChange={handleChange}
              required
              placeholder={isEn ? 'e.g. 5.5' : 'VD: 5.5'}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{isEn ? 'Max Duration (Months) *' : 'Kỳ Hạn Tối Đa (Tháng) *'}</label>
            <input
              type="number"
              name="maxDuration"
              value={formData.maxDuration}
              onChange={handleChange}
              required
              placeholder={isEn ? 'e.g. 12' : 'VD: 12'}
            />
          </div>

          <div className={styles.formGroup}>
            <label>{isEn ? 'Max Credit Limit (VND) *' : 'Hạn Mức Tối Đa (VNĐ) *'}</label>
            <input
              type="number"
              name="maxAmount"
              value={formData.maxAmount}
              onChange={handleChange}
              required
              placeholder={isEn ? 'e.g. 50000000' : 'VD: 50000000'}
            />
          </div>

          <div className={styles.formGroupCheckbox}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="active"
                checked={formData.active}
                onChange={handleChange}
              />
              <span className={styles.checkmark}></span>
              {isEn ? 'Activate this product tier' : 'Kích hoạt gói này'}
            </label>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={loading}>
              {isEn ? 'Cancel' : 'Hủy'}
            </button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? (isEn ? 'Saving...' : 'Đang lưu...') : (isEn ? 'Save Tier Package' : 'Lưu Gói Lãi Suất')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
