import React, { useState } from 'react';
import { X, CheckSquare, AlertTriangle, CheckCircle, RefreshCw, Landmark } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useLanguage } from '../../context/LanguageContext';
import styles from './PayrollApproveModal.module.scss';

export const PayrollApproveModal = ({
  selectedMonth,
  selectedYear,
  overview,
  payrollFundBalance,
  onClose,
  onSuccess
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [approving, setApproving] = useState(false);
  const [error, setError] = useState(null);

  const formatVnd = (val) => {
    return (val || 0).toLocaleString('vi-VN') + ' ₫';
  };

  const handleConfirmApprove = async () => {
    try {
      setApproving(true);
      setError(null);
      await api.put(API_ENDPOINTS.PAYROLL.APPROVE_ALL(selectedMonth, selectedYear));
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Lỗi phê duyệt bảng lương:', err);
      setError(err.response?.data?.message || (isEn ? 'Error occurred while approving payroll.' : 'Có lỗi xảy ra khi phê duyệt bảng lương.'));
    } finally {
      setApproving(false);
    }
  };

  const pendingCount = overview?.pendingApprovalCount || 0;
  const totalEmployees = overview?.totalEmployees || overview?.payrolls?.length || 0;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleBox}>
            <div className={styles.iconCircle}>
              <CheckSquare size={22} />
            </div>
            <div>
              <h2>{isEn ? 'Authorize & Approve Full Payroll Cycle' : 'Xác Nhận Phê Duyệt Toàn Bộ Bảng Lương'}</h2>
              <p className={styles.subtitle}>
                {isEn ? 'Payroll Period:' : 'Kỳ chi trả:'} <strong>{isEn ? `Month ${selectedMonth}/${selectedYear}` : `Tháng ${selectedMonth}/${selectedYear}`}</strong>
              </p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={approving} title={isEn ? 'Close' : 'Đóng'}>
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className={styles.modalBody}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.summaryCard}>
            <div className={styles.summaryRow}>
              <span className={styles.sLabel}>{isEn ? 'Payslips Pending Authorization:' : 'Số lượng phiếu lương cần duyệt:'}</span>
              <span className={styles.sValue}>
                <strong>{pendingCount}</strong> / {totalEmployees} {isEn ? 'slips' : 'phiếu'}
              </span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.sLabel}>{isEn ? 'Total Staff KPI Productivity Bonus:' : 'Tổng tiền thưởng KPI nhân viên:'}</span>
              <span className={styles.sValue}>{formatVnd(overview?.totalKpiBonus)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span className={styles.sLabel}>{isEn ? 'Total Net Take-Home Payroll Outlay:' : 'Tổng quỹ lương Net thực lĩnh:'}</span>
              <span className={styles.sHighlight}>{formatVnd(overview?.totalNetSalary)}</span>
            </div>
          </div>

          <div className={styles.fundNotice}>
            <span>{isEn ? 'Available Payroll Fund Balance (PAYROLL_FUND):' : 'Số dư Quỹ Lương (PAYROLL_FUND) hiện có:'}</span>
            <span>{formatVnd(payrollFundBalance != null ? payrollFundBalance : 0)}</span>
          </div>

          <div className={styles.warningBox}>
            <AlertTriangle size={18} />
            <div>
              <strong>{isEn ? 'Management Governance Acknowledgment:' : 'Xác nhận trách nhiệm quản trị:'}</strong>{' '}
              {isEn 
                ? 'Upon Director approval, all employee payslips transition to APPROVED state. The Accounting department will officially be granted clearance to disburse funds directly from PAYROLL_FUND to employee bank accounts.'
                : 'Sau khi Ban Giám Đốc xác nhận phê duyệt, toàn bộ phiếu lương sẽ chuyển sang trạng thái APPROVED (Đã Duyệt). Bộ phận Kế toán sẽ chính thức được cấp quyền giải ngân chi trả lương từ Quỹ PAYROLL_FUND cho nhân viên.'}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className={styles.modalFooter}>
          <button className={styles.cancelBtn} onClick={onClose} disabled={approving}>
            {isEn ? 'Review Directory' : 'Xem lại danh sách'}
          </button>
          <button
            className={styles.confirmBtn}
            onClick={handleConfirmApprove}
            disabled={approving || pendingCount === 0}
          >
            {approving ? (
              <>
                <RefreshCw size={16} className={styles.spinning} />
                <span>{isEn ? 'Authorizing...' : 'Đang phê duyệt...'}</span>
              </>
            ) : (
              <>
                <CheckCircle size={16} />
                <span>{isEn ? 'Confirm & Authorize Payroll' : 'Xác Nhận Phê Duyệt Bảng Lương'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
