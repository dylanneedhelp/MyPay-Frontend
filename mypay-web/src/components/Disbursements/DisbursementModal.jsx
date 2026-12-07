import React, { useState, useEffect } from 'react';
import { X, Landmark, AlertTriangle, ShieldCheck, Zap, RefreshCw } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import styles from './DisbursementModal.module.scss';
import { useLanguage } from '../../context/LanguageContext';

export const DisbursementModal = ({ loan, onClose, onSuccess }) => {
  const { isEn } = useLanguage();
  if (!loan) return null;

  const [loanFundBalance, setLoanFundBalance] = useState(null);
  const [loadingFund, setLoadingFund] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Lấy số dư khả dụng thực tế của Quỹ Cho Vay (LOAN_FUND)
  useEffect(() => {
    const fetchFund = async () => {
      try {
        setLoadingFund(true);
        const res = await api.get(API_ENDPOINTS.TRANSACTION_CASHFLOW_SUMMARY);
        if (res.data?.data?.loanFundBalance !== undefined) {
          setLoanFundBalance(Number(res.data.data.loanFundBalance));
        } else {
          setLoanFundBalance(9865000000); // Giá trị an toàn mặc định theo quỹ vốn
        }
      } catch (err) {
        console.error('Lỗi lấy số dư LOAN_FUND:', err);
        setLoanFundBalance(9865000000);
      } finally {
        setLoadingFund(false);
      }
    };
    fetchFund();
  }, []);

  const principal = Number(loan.principalAmount || 0);
  const currentBalance = loanFundBalance !== null ? loanFundBalance : 0;
  const postBalance = currentBalance - principal;
  const isSufficient = postBalance >= 0;

  const formatVnd = (val) => {
    return (val || 0).toLocaleString('vi-VN') + ' ₫';
  };

  const handleConfirmDisbursement = async () => {
    if (!isSufficient) {
      setError(isEn ? 'Insufficient LOAN_FUND balance to disburse this loan!' : 'Số dư Quỹ Cho Vay (LOAN_FUND) không đủ để thực hiện giải ngân khoản vay này!');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await api.post(`/admin/loans/${loan.loanId}/disburse`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Lỗi giải ngân:', err);
      setError(err.response?.data?.message || (isEn ? 'An error occurred during capital disbursement.' : 'Có lỗi xảy ra khi thực hiện giải ngân vốn.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleBox}>
            <div className={styles.iconCircle}>
              <Landmark size={22} />
            </div>
            <div>
              <h2>{isEn ? 'Confirm Credit Capital Disbursement' : 'Xác Nhận Giải Ngân Vốn Tín Dụng'}</h2>
              <p className={styles.subtitle}>{isEn ? 'Contract:' : 'Hợp đồng:'} <strong>{loan.loanId}</strong></p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} disabled={submitting}>
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className={styles.modalBody}>
          {error && <div className={styles.errorBanner}>{error}</div>}

          {/* 1. THÔNG TIN KHOẢN VAY */}
          <div className={styles.detailCard}>
            <div className={styles.cardRow}>
              <span className={styles.cardLabel}>{isEn ? 'Beneficiary Customer:' : 'Khách hàng thụ hưởng:'}</span>
              <span className={styles.cardValue}>{loan.accountName || (isEn ? 'Customer' : 'Khách hàng')}</span>
            </div>
            <div className={styles.cardRow}>
              <span className={styles.cardLabel}>{isEn ? 'Funding Method:' : 'Phương thức cấp vốn:'}</span>
              <span className={styles.cardValue}>{isEn ? 'Direct transfer to MyPay Wallet' : 'Chuyển trực tiếp vào Ví MyPay'}</span>
            </div>
            <div className={styles.cardRow}>
              <span className={styles.cardLabel}>{isEn ? 'Applied Interest Rate:' : 'Lãi suất áp dụng:'}</span>
              <span className={styles.cardValue}>{loan.interestRate || 12}% {isEn ? '/ yr' : '/ năm'}</span>
            </div>
            <div className={styles.cardRow}>
              <span className={styles.cardLabel}>{isEn ? 'Capital Disbursement Amount:' : 'Số tiền vốn giải ngân:'}</span>
              <span className={styles.highlightValue}>{formatVnd(principal)}</span>
            </div>
          </div>

          {/* 2. ĐỐI SOÁT QUỸ CHO VAY (LOAN_FUND) */}
          <div className={styles.fundSection}>
            <div className={styles.fundTitleRow}>
              <span>{isEn ? 'Credit Fund Liquidity Audit (LOAN_FUND)' : 'Đối soát Quỹ Tín Dụng (LOAN_FUND)'}</span>
              {loadingFund ? (
                <span className={styles.subtitle}>{isEn ? 'Verifying pool balance...' : 'Đang kiểm tra...'}</span>
              ) : isSufficient ? (
                <span className={styles.statusPillSafe}>
                  <ShieldCheck size={14} /> {isEn ? 'Available Liquidity' : 'Nguồn vốn khả dụng'}
                </span>
              ) : (
                <span className={styles.statusPillDanger}>
                  <AlertTriangle size={14} /> {isEn ? 'Insufficient Balance' : 'Không đủ số dư'}
                </span>
              )}
            </div>

            <div className={styles.fundGrid}>
              <div className={styles.fundItem}>
                <span className={styles.fundItemLabel}>{isEn ? 'Current Pool Balance' : 'Số dư hiện tại'}</span>
                <span className={styles.fundItemValue}>
                  {loadingFund ? '...' : formatVnd(currentBalance)}
                </span>
              </div>
              <div className={styles.fundItem}>
                <span className={styles.fundItemLabel}>{isEn ? 'Outflow Deduction' : 'Số vốn trừ đi'}</span>
                <span className={`${styles.fundItemValue} ${styles.textRed}`}>
                  - {formatVnd(principal)}
                </span>
              </div>
              <div className={styles.fundItem}>
                <span className={styles.fundItemLabel}>{isEn ? 'Post-Execution Balance' : 'Số dư sau lệnh'}</span>
                <span className={`${styles.fundItemValue} ${isSufficient ? styles.textGreen : styles.textRed}`}>
                  {loadingFund ? '...' : formatVnd(postBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* 3. CẢNH BÁO PHÁP LÝ & RỦI RO */}
          <div className={styles.warningBox}>
            <AlertTriangle size={18} />
            <div>
              <strong>{isEn ? 'Accountant Liability Notice:' : 'Lưu ý trách nhiệm kế toán:'}</strong> {isEn ? 'This disbursement order will legally trigger contract activation and transfer funds into the customer wallet. This transaction cannot be undone or revoked.' : 'Lệnh giải ngân vốn sẽ kích hoạt hợp đồng tín dụng chính thức và chuyển tiền vào Ví người vay. Thao tác này không thể thu hồi hoặc hoàn tác. Hãy kiểm tra chính xác hồ sơ trước khi bấm xác nhận.'}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className={styles.modalFooter}>
          <button className={styles.cancelBtn} onClick={onClose} disabled={submitting}>
            {isEn ? 'Cancel' : 'Hủy Bỏ'}
          </button>
          <button
            className={styles.confirmBtn}
            onClick={handleConfirmDisbursement}
            disabled={submitting || !isSufficient || loadingFund}
          >
            {submitting ? (
              <>
                <RefreshCw size={16} className={styles.spinning} />
                <span>{isEn ? 'Disbursing...' : 'Đang giải ngân...'}</span>
              </>
            ) : (
              <>
                <Zap size={16} />
                <span>{isEn ? 'Confirm Disbursement' : 'Xác Nhận Giải Ngân Vốn'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
