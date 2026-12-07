import React, { useState } from 'react';
import { X, Calendar, FileText } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useLanguage } from '../../context/LanguageContext';
import styles from './AttendanceLeaveModal.module.scss';

export const AttendanceLeaveModal = ({ onClose, onSuccess }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [formData, setFormData] = useState({
    fromDate: new Date().toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0],
    leaveType: 'ANNUAL_LEAVE',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.post(API_ENDPOINTS.ATTENDANCE.LEAVE, formData);
      onSuccess();
    } catch (err) {
      console.error('Lỗi gửi đơn nghỉ phép:', err);
      setError(err.response?.data?.message || (isEn ? 'An error occurred, please try again.' : 'Có lỗi xảy ra, vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.titleWithIcon}>
            <Calendar className={styles.headerIcon} size={20} />
            <h2>{isEn ? 'Leave Request & Timesheet Adjustment' : 'Đăng Ký Nghỉ Phép / Bổ Sung Công'}</h2>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title={isEn ? 'Close' : 'Đóng'}>
            <X size={18} />
          </button>
        </div>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>{isEn ? 'Leave Category *' : 'Loại nghỉ phép *'}</label>
            <select name="leaveType" value={formData.leaveType} onChange={handleChange} required>
              <option value="ANNUAL_LEAVE">{isEn ? 'Annual Paid Leave (Full Salary)' : 'Nghỉ phép năm (Hưởng nguyên lương)'}</option>
              <option value="SICK_LEAVE">{isEn ? 'Sick / Maternity Leave (Social Insurance)' : 'Nghỉ ốm đau / thai sản (Theo chế độ BHXH)'}</option>
              <option value="UNPAID_LEAVE">{isEn ? 'Unpaid Leave' : 'Nghỉ không hưởng lương'}</option>
            </select>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>{isEn ? 'From Date *' : 'Từ ngày *'}</label>
              <input
                type="date"
                name="fromDate"
                value={formData.fromDate}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>{isEn ? 'To Date *' : 'Đến ngày *'}</label>
              <input
                type="date"
                name="toDate"
                value={formData.toDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>{isEn ? 'Reason for Leave *' : 'Lý do nghỉ phép *'}</label>
            <textarea
              name="reason"
              rows={3}
              placeholder={isEn ? 'Enter specific reason for management approval...' : 'Nhập lý do cụ thể gửi Quản lý phê duyệt...'}
              value={formData.reason}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={loading}>
              {isEn ? 'Cancel' : 'Hủy bỏ'}
            </button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? (isEn ? 'Submitting...' : 'Đang gửi đơn...') : (isEn ? 'Submit Request' : 'Gửi Yêu Cầu')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
