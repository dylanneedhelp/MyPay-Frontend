import React, { useState } from 'react';
import { X, Building2, CreditCard, FileText, CheckCircle, AlertCircle, Sparkles, DollarSign } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useLanguage } from '../../context/LanguageContext';
import styles from './PaySalaryModal.module.scss';

export const PaySalaryModal = ({ payroll, onClose, onSuccess }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  if (!payroll) return null;

  const [companyBankSource, setCompanyBankSource] = useState('Vietcombank Doanh Nghiệp - 001100889999');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [recipientBankName, setRecipientBankName] = useState(payroll.bankName || 'MB Bank');
  const [recipientAccountNumber, setRecipientAccountNumber] = useState(payroll.bankAccountNumber || '0388999888');
  const [recipientAccountName, setRecipientAccountName] = useState(payroll.bankAccountName || payroll.employeeName || '');
  const [transactionReference, setTransactionReference] = useState(() => {
    return `SAL-UNC-${payroll.month}${String(payroll.year).slice(-2)}-${payroll.id}-${Date.now().toString().slice(-4)}`;
  });
  const [note, setNote] = useState(
    isEn
      ? `Salary disbursement Month ${payroll.month}/${payroll.year} for employee ${payroll.employeeName}`
      : `Chi trả lương Tháng ${payroll.month}/${payroll.year} cho NV ${payroll.employeeName}`
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const formatVnd = (val) => {
    return (val || 0).toLocaleString('vi-VN') + ' ₫';
  };

  const handleGenerateCode = () => {
    const randomCode = `FT${payroll.year}${String(payroll.month).padStart(2, '0')}${Date.now().toString().slice(-6)}`;
    setTransactionReference(randomCode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!transactionReference.trim()) {
      setError(isEn ? 'Please enter or generate a Bank Payment Order (UNC) / Reference ID.' : 'Vui lòng nhập hoặc tự tạo mã Ủy nhiệm chi (UNC) / Mã tham chiếu ngân hàng.');
      return;
    }

    if (paymentMethod === 'BANK_TRANSFER') {
      if (!recipientAccountNumber.trim()) {
        setError(isEn ? 'Please enter the employee beneficiary bank account number.' : 'Vui lòng nhập số tài khoản ngân hàng thụ hưởng của nhân viên.');
        return;
      }
      if (!recipientAccountName.trim()) {
        setError(isEn ? 'Please enter the beneficiary account holder name.' : 'Vui lòng nhập tên chủ tài khoản ngân hàng thụ hưởng.');
        return;
      }
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        paymentMethod,
        transactionReference: transactionReference.trim(),
        companyBankSource,
        recipientBankName: recipientBankName.trim(),
        recipientAccountNumber: recipientAccountNumber.trim(),
        recipientAccountName: recipientAccountName.trim(),
        note: note.trim()
      };

      const res = await api.post(API_ENDPOINTS.PAYROLL.PAY(payroll.id), payload);
      if (res.data?.code === 200) {
        alert(isEn 
          ? `Successfully disbursed salary to employee ${payroll.employeeName} (${recipientBankName} - ${recipientAccountNumber})! Payroll Fund deducted and Ledger recorded.`
          : `Đã hoàn tất chi trả lương cho nhân viên ${payroll.employeeName} vào tài khoản ${recipientBankName} - ${recipientAccountNumber}! Hệ thống đã tự động trừ Quỹ Lương và ghi nhận Sổ Cái.`);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        setError(res.data?.message || (isEn ? 'Error confirming payment.' : 'Có lỗi xảy ra khi xác nhận thanh toán.'));
      }
    } catch (err) {
      console.error('Lỗi xác nhận chi trả lương:', err);
      setError(err.response?.data?.message || (isEn ? 'Cannot connect to payment server.' : 'Không thể kết nối đến máy chủ thanh toán.'));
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
            <div className={styles.iconCircle}>
              <CreditCard size={20} />
            </div>
            <div>
              <h3>{isEn ? 'Execute Salary Payment & Ledger Posting' : 'Xác Nhận Chi Trả Lương & Ghi Sổ Cái'}</h3>
              <p>{isEn ? 'Live banking transfer reconciliation and payroll fund settlement' : 'Mô phỏng đối soát chuyển khoản ngân hàng thực tế ngoài đời'}</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title={isEn ? 'Close' : 'Đóng'}>
            <X size={20} />
          </button>
        </div>

        {/* SUMMARY CARD */}
        <div className={styles.summaryCard}>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>{isEn ? 'Beneficiary Employee:' : 'Nhân viên thụ hưởng:'}</span>
            <strong className={styles.summaryValue}>{payroll.employeeName} ({payroll.employeeProfileId})</strong>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>{isEn ? 'Department / Role:' : 'Phòng ban / Chức vụ:'}</span>
            <span className={styles.summaryValue}>{payroll.department || (isEn ? 'Operations' : 'Nghiệp vụ')}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>{isEn ? 'Payroll Period:' : 'Kỳ lương thanh toán:'}</span>
            <span className={styles.summaryValue}>{isEn ? `Month ${payroll.month}/${payroll.year}` : `Tháng ${payroll.month}/${payroll.year}`}</span>
          </div>
          <div className={styles.divider} />
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>{isEn ? 'Net Take-Home Amount:' : 'Số tiền thực nhận (Net):'}</span>
            <span className={styles.netSalaryHighlight}>{formatVnd(payroll.netSalary)}</span>
          </div>
        </div>

        {error && (
          <div className={styles.errorBanner}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className={styles.formBody}>
          {/* TÀI KHOẢN NGUỒN */}
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>
              <Building2 size={15} />
              <span>{isEn ? 'MyPay Corporate Source Account:' : 'Tài khoản Ngân hàng nguồn của Công ty MyPay:'}</span>
            </label>
            <select
              value={companyBankSource}
              onChange={(e) => setCompanyBankSource(e.target.value)}
              className={styles.selectInput}
            >
              <option value="Vietcombank Doanh Nghiệp - 001100889999">
                {isEn ? 'Vietcombank Corporate - 001100889999 (Primary Payroll Fund)' : 'Vietcombank Doanh Nghiệp - 001100889999 (Tài khoản Quỹ Lương chính)'}
              </option>
              <option value="Techcombank Doanh Nghiệp - 190355667788">
                {isEn ? 'Techcombank Corporate - 190355667788 (Secondary Operating Fund)' : 'Techcombank Doanh Nghiệp - 190355667788 (Tài khoản Vận hành phụ)'}
              </option>
              <option value="BIDV Doanh Nghiệp - 120100099988">
                {isEn ? 'BIDV Corporate - 120100099988' : 'BIDV Doanh Nghiệp - 120100099988'}
              </option>
            </select>
          </div>

          {/* PHƯƠNG THỨC */}
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>{isEn ? 'Payment Channel:' : 'Phương thức thực tế:'}</label>
            <div className={styles.methodPillRow}>
              <button
                type="button"
                className={`${styles.methodPill} ${paymentMethod === 'BANK_TRANSFER' ? styles.methodActive : ''}`}
                onClick={() => setPaymentMethod('BANK_TRANSFER')}
              >
                {isEn ? 'Instant 24/7 Bank Transfer (Recommended)' : 'Chuyển khoản Ngân hàng 24/7 (Khuyên dùng)'}
              </button>
              <button
                type="button"
                className={`${styles.methodPill} ${paymentMethod === 'CASH' ? styles.methodActive : ''}`}
                onClick={() => setPaymentMethod('CASH')}
              >
                {isEn ? 'Over-the-Counter Cash' : 'Tiền mặt tại quầy'}
              </button>
            </div>
          </div>

          {/* TÀI KHOẢN THỤ HƯỞNG CỦA NHÂN VIÊN */}
          {paymentMethod === 'BANK_TRANSFER' && (
            <div className={styles.recipientCard}>
              <div className={styles.recipientHeader}>
                <CreditCard size={15} />
                <span>{isEn ? 'Employee Beneficiary Bank Account (Audit Reconciled):' : 'Tài khoản Ngân hàng thụ hưởng của Nhân viên (Kiểm toán & Đối soát):'}</span>
              </div>
              <div className={styles.recipientGrid}>
                <div className={styles.inputCol}>
                  <label className={styles.subLabel}>{isEn ? 'Receiving Bank:' : 'Ngân hàng nhận:'}</label>
                  <select
                    value={recipientBankName}
                    onChange={(e) => setRecipientBankName(e.target.value)}
                    className={styles.selectInput}
                  >
                    <option value="MB Bank">{isEn ? 'MB Bank (Military Bank)' : 'MB Bank (Ngân hàng Quân Đội)'}</option>
                    <option value="Vietcombank">Vietcombank</option>
                    <option value="Techcombank">Techcombank</option>
                    <option value="BIDV">BIDV</option>
                    <option value="VietinBank">VietinBank</option>
                    <option value="ACB">{isEn ? 'ACB (Asia Commercial Bank)' : 'ACB (Á Châu)'}</option>
                    <option value="VPBank">VPBank</option>
                    <option value="TPBank">TPBank</option>
                  </select>
                </div>

                <div className={styles.inputCol}>
                  <label className={styles.subLabel}>{isEn ? 'Account Number:' : 'Số tài khoản:'}</label>
                  <input
                    type="text"
                    value={recipientAccountNumber}
                    onChange={(e) => setRecipientAccountNumber(e.target.value)}
                    placeholder="VD: 0388999888"
                    className={styles.textInput}
                    required
                  />
                </div>

                <div className={styles.inputCol}>
                  <label className={styles.subLabel}>{isEn ? 'Account Holder Name:' : 'Tên chủ thẻ:'}</label>
                  <input
                    type="text"
                    value={recipientAccountName}
                    onChange={(e) => setRecipientAccountName(e.target.value)}
                    placeholder="VD: NGUYEN VAN A"
                    className={styles.textInput}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* MÃ UNC / MÃ THAM CHIẾU */}
          <div className={styles.formGroup}>
            <div className={styles.labelWithAction}>
              <label className={styles.formLabel}>
                <FileText size={15} />
                <span>{isEn ? 'Bank Transaction / Payment Order (UNC) Reference:' : 'Mã giao dịch ngân hàng / Số Ủy nhiệm chi (UNC):'}</span>
              </label>
              <button
                type="button"
                className={styles.generateBtn}
                onClick={handleGenerateCode}
                title={isEn ? 'Auto-generate simulated FT transaction code' : 'Tự sinh mã giao dịch ngân hàng giả lập'}
              >
                <Sparkles size={13} />
                <span>{isEn ? 'Generate FT Code' : 'Tự sinh mã FT'}</span>
              </button>
            </div>
            <input
              type="text"
              value={transactionReference}
              onChange={(e) => setTransactionReference(e.target.value)}
              placeholder={isEn ? "E.g., FT260908123456 or UNC-09-01" : "VD: FT260908123456 hoặc UNC-09-01"}
              className={styles.textInput}
              required
            />
            <span className={styles.helperText}>
              {isEn ? 'Real-world reference printed on debit vouchers / bank statements for ledger audit.' : 'Mã tham chiếu thực tế in trên giấy báo nợ / sao kê ngân hàng để đối soát kiểm toán.'}
            </span>
          </div>

          {/* GHI CHÚ */}
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>{isEn ? 'Transfer Memo / Notes:' : 'Ghi chú chuyển khoản:'}</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows="2"
              className={styles.textareaInput}
            />
          </div>

          {/* ACTIONS */}
          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={loading}
            >
              {isEn ? 'Cancel' : 'Hủy bỏ'}
            </button>
            <button
              type="submit"
              className={styles.confirmBtn}
              disabled={loading}
            >
              {loading ? (
                <span>{isEn ? 'Posting to Ledger...' : 'Đang ghi Sổ Cái...'}</span>
              ) : (
                <>
                  <CheckCircle size={16} />
                  <span>{isEn ? 'Confirm & Deduct Payroll Fund' : 'Xác Nhận & Trừ Quỹ Lương'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
