import React from 'react';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Printer, 
  Copy, 
  Check, 
  ArrowRight, 
  Wallet, 
  Hash, 
  Calendar, 
  FileText, 
  DollarSign,
  Building,
  CreditCard,
  UserCheck
} from 'lucide-react';
import { Button } from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import styles from './TransactionReceiptModal.module.scss';

export const TransactionReceiptModal = ({ transaction, onClose }) => {
  const [copied, setCopied] = React.useState(false);
  const { language, t } = useLanguage();

  React.useEffect(() => {
    const handleBeforePrint = () => {
      document.body.classList.add('is-printing-voucher');
    };
    const handleAfterPrint = () => {
      document.body.classList.remove('is-printing-voucher');
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      document.body.classList.remove('is-printing-voucher');
    };
  }, []);

  if (!transaction) return null;

  const handlePrint = () => {
    document.body.classList.add('is-printing-voucher');
    window.print();
  };

  const handleCopy = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatCurrency = (val) => {
    if (val === null || val === undefined) return '0 ₫';
    return new Intl.NumberFormat(language === 'en' ? 'en-US' : 'vi-VN', { 
      style: 'currency', 
      currency: 'VND' 
    }).format(val);
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return '--';
    try {
      const d = new Date(isoString);
      return d.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  const getTypeBadge = (type) => {
    const isEn = language === 'en';
    switch (type) {
      case 'LOAN_DISBURSEMENT':
        return { label: isEn ? 'Loan Disbursement' : 'Giải ngân khoản vay', color: styles.badgeDisburse };
      case 'LOAN_REPAYMENT':
        return { label: isEn ? 'Loan Repayment' : 'Thanh toán nợ vay', color: styles.badgeRepay };
      case 'TOP_UP':
        return { label: isEn ? 'Wallet Top-up' : 'Nạp tiền vào ví', color: styles.badgeTopUp };
      case 'WITHDRAW':
        return { label: isEn ? 'Bank Withdrawal' : 'Rút tiền về ngân hàng', color: styles.badgeWithdraw };
      case 'TRANSFER':
        return { label: isEn ? 'Wallet Transfer' : 'Chuyển tiền ví - ví', color: styles.badgeTransfer };
      case 'SALARY_PAYMENT':
        return { label: isEn ? 'Staff Payroll Disbursement' : 'Chi trả lương nhân viên', color: styles.badgeDisburse };
      default:
        return { label: type || (isEn ? 'Transaction' : 'Giao dịch'), color: styles.badgeDefault };
    }
  };

  const typeInfo = getTypeBadge(transaction.transactionType);
  const isSuccess = transaction.status === 'SUCCESS';
  const isFailed = transaction.status === 'FAILED';
  const isPositive = ['TOP_UP', 'LOAN_REPAYMENT'].includes(transaction.transactionType);
  const isNegative = ['LOAN_DISBURSEMENT', 'WITHDRAW', 'SALARY_PAYMENT'].includes(transaction.transactionType);

  const isEn = language === 'en';

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header - Handshake Monochrome style with clean stamp */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleGroup}>
            <div className={styles.brandLogo}>mypay</div>
            <div className={styles.headerDivider} />
            <span className={styles.headerSubtitle}>
              {isEn ? 'ACCOUNTING LEDGER • DIGITAL RECONCILIATION VOUCHER' : 'SỔ CÁI KẾ TOÁN • BIÊN LAI ĐIỆN TỬ ĐỐI SOÁT'}
            </span>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label={t('common.close', 'Đóng')}>
            <X size={20} />
          </button>
        </div>

        {/* Receipt Body */}
        <div className={styles.receiptBody}>
          {/* Status & Amount Hero Banner */}
          <div className={styles.amountBanner}>
            <div className={styles.statusIndicator}>
              {isSuccess && <CheckCircle2 size={32} className={styles.iconSuccess} />}
              {isFailed && <XCircle size={32} className={styles.iconFailed} />}
              {!isSuccess && !isFailed && <Clock size={32} className={styles.iconPending} />}
              <span className={`${styles.statusText} ${isSuccess ? styles.textSuccess : isFailed ? styles.textFailed : styles.textPending}`}>
                {isSuccess 
                  ? (isEn ? 'TRANSACTION SUCCESSFUL' : 'GIAO DỊCH THÀNH CÔNG') 
                  : isFailed 
                  ? (isEn ? 'TRANSACTION FAILED' : 'GIAO DỊCH THẤT BẠI') 
                  : (isEn ? 'PROCESSING' : 'ĐANG XỬ LÝ')}
              </span>
            </div>

            <div className={`${styles.amountValue} ${isPositive ? styles.amountPositive : isNegative ? styles.amountNegative : ''}`}>
              {isPositive ? '+' : isNegative ? '-' : ''} {formatCurrency(transaction.amount)}
            </div>

            <div className={styles.typeBadgeRow}>
              <span className={`${styles.typeBadge} ${typeInfo.color}`}>
                {typeInfo.label}
              </span>
            </div>
          </div>

          {/* 2-Column Structured Metadata Section */}
          <div className={styles.metadataCard}>
            <div className={styles.metadataTitle}>
              {isEn ? 'Accounting Voucher Information' : 'Thông Tin Chứng Từ Hạch Toán'}
            </div>
            <div className={styles.metadataGrid}>
              {/* Cột 1: Định danh & Khách hàng */}
              <div className={styles.metaColumn}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><Hash size={13} /> {isEn ? 'Transaction ID:' : 'Mã giao dịch:'}</span>
                  <span className={styles.metaValueCode}>
                    {transaction.id}
                    <button
                      className={styles.copyBtn}
                      onClick={() => handleCopy(transaction.id)}
                      title={isEn ? 'Copy ID' : 'Sao chép mã'}
                    >
                      {copied ? <Check size={13} className={styles.copiedIcon} /> : <Copy size={13} />}
                    </button>
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><Calendar size={13} /> {isEn ? 'Accounting Time:' : 'Thời gian hạch toán:'}</span>
                  <span className={styles.metaValue}>
                    {formatDateTime(transaction.createdAt)}
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><UserCheck size={13} /> {isEn ? 'Customer / Partner:' : 'Khách hàng:'}</span>
                  <span className={styles.metaValue} style={{ fontWeight: 600 }}>
                    {transaction.customerName || '--'} {transaction.customerPhone ? `(${transaction.customerPhone})` : ''}
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><Wallet size={13} /> {isEn ? 'Customer Wallet:' : 'Ví khách hàng:'}</span>
                  <span className={styles.metaValueCode}>
                    {transaction.customerWalletId || '--'}
                  </span>
                </div>
              </div>

              {/* Cột 2: Nghiệp vụ & Quỹ hệ thống */}
              <div className={styles.metaColumn}>
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><FileText size={13} /> {isEn ? 'Operation:' : 'Nghiệp vụ:'}</span>
                  <span className={styles.metaValue} style={{ fontWeight: 600 }}>
                    {typeInfo.label}
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><FileText size={13} /> {isEn ? 'Reference / Loan:' : 'Tham chiếu / Khoản vay:'}</span>
                  <span className={styles.metaValueCode}>
                    {transaction.referenceId ? `#${transaction.referenceId}` : '--'}
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><Building size={13} /> {isEn ? 'System Fund:' : 'Quỹ hệ thống:'}</span>
                  <span className={styles.metaValue}>
                    {transaction.systemAccountName || (isEn ? 'Loan Fund (LOAN_FUND)' : 'Quỹ Giải Ngân (LOAN_FUND)')}
                  </span>
                </div>

                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}><DollarSign size={13} /> {isEn ? 'Fee / Revenue:' : 'Phí / Lợi nhuận:'}</span>
                  <span className={styles.metaValue} style={{ color: transaction.feeAmount > 0 ? '#10b981' : 'inherit', fontWeight: 600 }}>
                    {formatCurrency(transaction.feeAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* THÔNG TIN TÀI KHOẢN NGÂN HÀNG LIÊN KẾT (Dành cho TOP_UP & WITHDRAW) */}
          {(transaction.bankName || transaction.bankAccountNumber || transaction.transactionType === 'TOP_UP' || transaction.transactionType === 'WITHDRAW') && (
            <div className={styles.bankInfoCard}>
              <div className={styles.bankCardHeader}>
                <CreditCard size={15} /> {isEn ? 'Linked Bank Account Information' : 'Tài Khoản Ngân Hàng Liên Kết'}
              </div>
              <div className={styles.bankGrid}>
                <div className={styles.bankCell}>
                  <span className={styles.bankCellLabel}>{isEn ? 'Bank Name' : 'Tên ngân hàng'}</span>
                  <span className={styles.bankCellVal}>{transaction.bankName || (isEn ? 'Linked Bank' : 'Ngân hàng liên kết')}</span>
                </div>
                <div className={styles.bankCell}>
                  <span className={styles.bankCellLabel}>{isEn ? 'Account Number' : 'Số tài khoản'}</span>
                  <span className={styles.bankCellValMono}>{transaction.bankAccountNumber || '--'}</span>
                </div>
                <div className={styles.bankCell}>
                  <span className={styles.bankCellLabel}>{isEn ? 'Account Holder' : 'Chủ tài khoản'}</span>
                  <span className={styles.bankCellVal}>{transaction.bankAccountHolder || (transaction.customerName ? transaction.customerName.toUpperCase() : '--')}</span>
                </div>
              </div>
            </div>
          )}

          {/* KHUNG ĐỐI SOÁT KẾ TOÁN 2 ĐẦU (DOUBLE-ENTRY AUDIT TRAIL) */}
          {(transaction.sourceName || transaction.destinationName) ? (
            <div className={styles.doubleEntrySection}>
              <div className={styles.doubleEntryHeader}>
                <ArrowRight size={15} /> {isEn ? 'Double-Entry Ledger Audit Trail' : 'Nhật Ký Đối Soát Bút Toán 2 Đầu (Double-Entry Ledger)'}
              </div>
              <div className={styles.doubleEntryGrid}>
                {/* Bên Gửi / Nguồn Trích Tiền */}
                <div className={styles.entryCard}>
                  <div className={styles.entryHeader}>
                    <span className={`${styles.entryRole} ${styles.debitBadge}`}>
                      {isEn ? 'DEBIT SOURCE' : 'BÊN TRÍCH TIỀN (DEBIT)'}
                    </span>
                    <span className={styles.entryName}>{transaction.sourceName || (isEn ? 'Source Wallet' : 'Ví trích tiền')}</span>
                  </div>
                  {transaction.sourceWalletId && (
                    <div className={styles.entryAccount}>ID: {transaction.sourceWalletId}</div>
                  )}
                  {(transaction.sourcePreBalance !== null && transaction.sourcePreBalance !== undefined) && (
                    <div className={styles.entryFlow}>
                      <div className={styles.flowRow}>
                        <span className={styles.flowLabel}>{isEn ? 'Pre-balance:' : 'Số dư trước:'}</span>
                        <span className={styles.flowVal}>{formatCurrency(transaction.sourcePreBalance)}</span>
                      </div>
                      <div className={styles.flowRow}>
                        <span className={styles.flowLabel}>{isEn ? 'Post-balance:' : 'Số dư sau:'}</span>
                        <span className={styles.flowValNeg}>{formatCurrency(transaction.sourcePostBalance)}</span>
                      </div>
                      <div className={styles.diffPillNeg}>
                        {isEn ? 'Change:' : 'Biến động:'} -{formatCurrency(transaction.amount)}
                      </div>
                    </div>
                  )}
                </div>

                {/* Bên Nhận / Nguồn Thụ Hưởng */}
                <div className={styles.entryCard}>
                  <div className={styles.entryHeader}>
                    <span className={`${styles.entryRole} ${styles.creditBadge}`}>
                      {isEn ? 'CREDIT BENEFICIARY' : 'BÊN THỤ HƯỞNG (CREDIT)'}
                    </span>
                    <span className={styles.entryName}>{transaction.destinationName || (isEn ? 'Beneficiary Wallet' : 'Ví thụ hưởng')}</span>
                  </div>
                  {transaction.destinationWalletId && (
                    <div className={styles.entryAccount}>ID: {transaction.destinationWalletId}</div>
                  )}
                  {(transaction.destinationPostBalance !== null && transaction.destinationPostBalance !== undefined) && (
                    <div className={styles.entryFlow}>
                      <div className={styles.flowRow}>
                        <span className={styles.flowLabel}>{isEn ? 'Pre-balance:' : 'Số dư trước:'}</span>
                        <span className={styles.flowVal}>{formatCurrency(transaction.destinationPreBalance)}</span>
                      </div>
                      <div className={styles.flowRow}>
                        <span className={styles.flowLabel}>{isEn ? 'Post-balance:' : 'Số dư sau:'}</span>
                        <span className={styles.flowValPos}>{formatCurrency(transaction.destinationPostBalance)}</span>
                      </div>
                      <div className={styles.diffPillPos}>
                        {isEn ? 'Change:' : 'Biến động:'} +{formatCurrency(transaction.amount)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Fallback biến động số dư đơn */
            (transaction.preBalance !== null && transaction.preBalance !== undefined) && (
              <div className={styles.singleBalanceCard}>
                <div className={styles.singleBalanceTitle}>
                  {isEn ? 'Customer Wallet Balance Fluctuation' : 'Biến Động Số Dư Ví Khách Hàng'}
                </div>
                <div className={styles.singleBalanceFlow}>
                  <div className={styles.balanceCol}>
                    <span className={styles.balanceLabel}>{isEn ? 'Pre-balance:' : 'Số dư trước:'}</span>
                    <span className={styles.balanceVal}>{formatCurrency(transaction.preBalance)}</span>
                  </div>
                  <ArrowRight size={20} className={styles.flowArrow} />
                  <div className={styles.balanceCol}>
                    <span className={styles.balanceLabel}>{isEn ? 'Post-balance:' : 'Số dư sau:'}</span>
                    <span className={styles.balanceValPost}>{formatCurrency(transaction.postBalance)}</span>
                  </div>
                </div>
              </div>
            )
          )}

          {/* Message / Diễn giải */}
          <div className={styles.messageBox}>
            <span className={styles.messageLabel}>{isEn ? 'Description / Notes:' : 'Nội dung diễn giải:'}</span>
            <span className={styles.messageContent}>
              {transaction.message || (isEn ? 'Automated accounting by MyPay Core system' : 'Hạch toán tự động hệ thống MyPay Core')}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <Button variant="secondary" onClick={handlePrint} className={styles.printBtn}>
            <Printer size={16} /> {isEn ? 'Print Voucher' : 'In biên lai'}
          </Button>
          <Button variant="primary" onClick={onClose} className={styles.closeActionBtn}>
            {t('common.close', 'Đóng')}
          </Button>
        </div>
      </div>
    </div>
  );
};
