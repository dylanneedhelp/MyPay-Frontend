import React, { useState } from 'react';
import { X, Printer, CheckCircle, Clock, DollarSign, User, ShieldCheck, Briefcase } from 'lucide-react';
import { PaySalaryModal } from './PaySalaryModal';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import styles from './PayslipModal.module.scss';
import logoMypay from '../../assets/LOGOMYPAY.jpg';

export const PayslipModal = ({ payroll, onClose, onPaymentSuccess }) => {
  const { role, user } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [error, setError] = useState(null);

  if (!payroll) return null;

  const isAccountant = role?.includes('ACCOUNTANT') || role?.includes('ADMIN');
  const isPaid = payroll.paymentStatus === 'PAID';

  const formatVnd = (num) => {
    return (num || 0).toLocaleString('vi-VN') + ' ₫';
  };

  const handleOpenPayModal = () => {
    setIsPayModalOpen(true);
  };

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

  const handlePrint = () => {
    document.body.classList.add('is-printing-voucher');
    window.print();
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* MODAL TOP HEADER */}
        <div className={styles.topActions}>
          <div className={styles.statusBadgeWrapper}>
            <span className={`${styles.statusBadge} ${styles['status_' + (payroll.paymentStatus || 'PENDING')]}`}>
              {isPaid 
                ? (isEn ? 'PAID' : 'ĐÃ THANH TOÁN') 
                : payroll.paymentStatus === 'APPROVED' 
                ? (isEn ? 'APPROVED' : 'ĐÃ PHÊ DUYỆT') 
                : (isEn ? 'PENDING APPROVAL' : 'CHỜ PHÊ DUYỆT')}
            </span>
          </div>
          <div className={styles.btnGroup}>
            <button className={styles.printBtn} onClick={handlePrint} title={isEn ? 'Print payslip' : 'In phiếu lương'}>
              <Printer size={16} />
              <span>{isEn ? 'Print Slip' : 'In Phiếu'}</span>
            </button>
            <button className={styles.closeBtn} onClick={onClose} title={isEn ? 'Close' : 'Đóng'}>
              <X size={18} />
            </button>
          </div>
        </div>

        {error && <div className={styles.errorMessage}>{error}</div>}

        {/* PRINTABLE SLIP CONTENT */}
        <div className={styles.slipBody}>
          {/* 1. BRAND HEADER */}
          <div className={styles.brandHeader}>
            <div className={styles.brandLeft}>
              <img src={logoMypay} alt="MyPay" className={styles.logoImg} />
              <div>
                <h1 className={styles.companyName}>{isEn ? 'MYPAY FINANCIAL TECHNOLOGY JSC' : 'CÔNG TY CỔ PHẦN CÔNG NGHỆ TÀI CHÍNH MYPAY'}</h1>
                <p className={styles.companyMeta}>{isEn ? 'Centralized HR & Compensation Management System' : 'Hệ Thống Quản Trị Nhân Sự & Kế Toán Lương Tập Trung'}</p>
              </div>
            </div>
            <div className={styles.slipTitleBox}>
              <h2>{isEn ? 'STAFF PAYSLIP' : 'PHIẾU LƯƠNG NHÂN VIÊN'}</h2>
              <div className={styles.slipMonth}>
                {isEn ? `PAYROLL PERIOD: MONTH ${payroll.month < 10 ? `0${payroll.month}` : payroll.month}/${payroll.year}` : `KỲ LƯƠNG: THÁNG ${payroll.month < 10 ? `0${payroll.month}` : payroll.month}/${payroll.year}`}
              </div>
              <div className={styles.slipCode}>{isEn ? 'Voucher Code:' : 'Mã phiếu:'} #PAY-{payroll.id}</div>
            </div>
          </div>

          {/* 2. EMPLOYEE INFORMATION */}
          <div className={styles.empInfoCard}>
            <div className={styles.empInfoRow}>
              <div className={styles.infoCol}>
                <span className={styles.label}>{isEn ? 'Employee Full Name:' : 'Họ và tên nhân viên:'}</span>
                <span className={styles.valueHighlight}>{payroll.employeeName}</span>
              </div>
              <div className={styles.infoCol}>
                <span className={styles.label}>{isEn ? 'Staff ID:' : 'Mã nhân sự:'}</span>
                <span className={styles.valueMono}>{payroll.employeeId}</span>
              </div>
              <div className={styles.infoCol}>
                <span className={styles.label}>{isEn ? 'Department / Unit:' : 'Phòng ban / Bộ phận:'}</span>
                <span className={styles.value}>{payroll.department}</span>
              </div>
            </div>
            <div className={styles.empInfoRow}>
              <div className={styles.infoCol}>
                <span className={styles.label}>{isEn ? 'Title / Role:' : 'Chức danh / Vai trò:'}</span>
                <span className={styles.value}>{payroll.role}</span>
              </div>
              <div className={styles.infoCol}>
                <span className={styles.label}>{isEn ? 'Base Contract Salary:' : 'Lương cơ bản hợp đồng:'}</span>
                <span className={styles.value}>{formatVnd(payroll.baseSalary)}</span>
              </div>
              <div className={styles.infoCol}>
                <span className={styles.label}>{isEn ? 'Actual / Standard Work Days:' : 'Ngày công thực tế / Chuẩn:'}</span>
                <span className={styles.value}>{payroll.actualWorkDays} / {payroll.standardWorkDays} {isEn ? 'days' : 'ngày'}</span>
              </div>
            </div>
            <div className={styles.empInfoRow}>
              <div className={styles.infoCol} style={{ gridColumn: '1 / -1' }}>
                <span className={styles.label}>{isEn ? 'Beneficiary Bank Account:' : 'Tài khoản ngân hàng nhận lương (Thụ hưởng):'}</span>
                <span className={styles.value} style={{ color: '#0369a1', fontWeight: 700 }}>
                  {payroll.bankName || 'MB Bank'} - {payroll.bankAccountNumber || '0388999888'} ({payroll.bankAccountName || payroll.employeeName})
                </span>
              </div>
            </div>
          </div>

          {/* 3. TWO-COLUMN BREAKDOWN */}
          <div className={styles.breakdownGrid}>
            {/* THU NHẬP */}
            <div className={styles.columnCard}>
              <div className={styles.colHeader}>
                <DollarSign size={16} />
                <span>{isEn ? 'I. GROSS EARNINGS' : 'I. CÁC KHOẢN THU NHẬP (GROSS)'}</span>
              </div>
              <div className={styles.lineList}>
                <div className={styles.lineItem}>
                  <span>{isEn ? '1. Prorated Base Salary:' : '1. Lương cơ bản theo ngày công:'}</span>
                  <span className={styles.amount}>{formatVnd(payroll.actualBaseSalary)}</span>
                </div>
                <div className={styles.lineItem}>
                  <span>{isEn ? '2. Fixed Allowances (Lunch, Position):' : '2. Phụ cấp định mức (Ăn trưa, chức vụ):'}</span>
                  <span className={styles.amount}>{formatVnd(payroll.allowanceAmount)}</span>
                </div>
                <div className={styles.lineItem}>
                  <div>
                    <span>{isEn ? '3. Productivity KPI Commission:' : '3. Thưởng KPI năng suất thực tế:'}</span>
                    <div className={styles.kpiNote}>
                      {payroll.kpiDetails || `${payroll.kpiTasksCount} ${isEn ? 'tasks' : 'nghiệp vụ'} x ${formatVnd(payroll.kpiRate)}`}
                    </div>
                  </div>
                  <span className={styles.amountKpi}>+{formatVnd(payroll.kpiBonusAmount)}</span>
                </div>
              </div>
              <div className={styles.colFooter}>
                <span>{isEn ? 'Total Gross Earnings:' : 'Tổng thu nhập Gross:'}</span>
                <span className={styles.grossTotal}>{formatVnd(payroll.grossSalary)}</span>
              </div>
            </div>

            {/* KHẤU TRỪ */}
            <div className={styles.columnCard}>
              <div className={styles.colHeader}>
                <ShieldCheck size={16} />
                <span>{isEn ? 'II. DEDUCTIONS & STATUTORY OBLIGATIONS' : 'II. CÁC KHOẢN KHẤU TRỪ & NGHĨA VỤ'}</span>
              </div>
              <div className={styles.lineList}>
                <div className={styles.lineItem}>
                  <div>
                    <span>{isEn ? '1. Statutory Insurance (Social, Health, Unemployment):' : '1. Bảo hiểm bắt buộc (BHXH, BHYT, BHTN):'}</span>
                    <div className={styles.subNote}>{isEn ? '10.5% statutory rate on agreed base salary' : '10.5% trên mức lương cơ sở thỏa thuận'}</div>
                  </div>
                  <span className={styles.amountDeduct}>-{formatVnd(payroll.insuranceDeduction)}</span>
                </div>
                <div className={styles.lineItem}>
                  <div>
                    <span>{isEn ? '2. Personal Income Tax (PIT):' : '2. Thuế thu nhập cá nhân (TNCN):'}</span>
                    <div className={styles.subNote}>{isEn ? 'Progressive statutory tariff bracket' : 'Biểu thuế lũy tiến từng phần theo quy định'}</div>
                  </div>
                  <span className={styles.amountDeduct}>-{formatVnd(payroll.personalIncomeTax)}</span>
                </div>
              </div>
              <div className={styles.colFooter}>
                <span>{isEn ? 'Total Deductions:' : 'Tổng các khoản giảm trừ:'}</span>
                <span className={styles.deductTotal}>-{formatVnd(payroll.deductionAmount)}</span>
              </div>
            </div>
          </div>

          {/* 4. NET TAKE-HOME SALARY HIGHLIGHT */}
          <div className={styles.netTakeHomeCard}>
            <div className={styles.netLeft}>
              <div className={styles.netLabel}>{isEn ? 'NET TAKE-HOME DISBURSEMENT (TRANSFER)' : 'LƯƠNG THỰC LĨNH CHUYỂN KHOẢN (NET TAKE-HOME)'}</div>
              <div className={styles.netFormula}>
                = {isEn ? 'Gross Earnings' : 'Tổng thu nhập Gross'} ({formatVnd(payroll.grossSalary)}) - {isEn ? 'Total Deductions' : 'Tổng khấu trừ'} ({formatVnd(payroll.deductionAmount)})
              </div>
            </div>
            <div className={styles.netRight}>
              <div className={styles.netValue}>{formatVnd(payroll.netSalary)}</div>
            </div>
          </div>

          {/* 5. AUDIT TRAIL & SIGNATURES */}
          <div className={styles.auditCard}>
            <div className={styles.auditRow}>
              <div>
                <strong>{isEn ? 'Prepared by:' : 'Người lập bảng:'}</strong> {isEn ? 'MyPay HR Department' : 'Phòng Nhân Sự MyPay'}
              </div>
              <div>
                <strong>{isEn ? 'Approval Authority:' : 'Cấp phê duyệt:'}</strong> {payroll.approvedBy || (isEn ? 'Board of Directors' : 'Ban Giám Đốc')}
                {payroll.approvedAt && ` (${isEn ? 'At' : 'Lúc'} ${new Date(payroll.approvedAt).toLocaleString(isEn ? 'en-US' : 'vi-VN')})`}
              </div>
              <div>
                <strong>{isEn ? 'Payment Status:' : 'Trạng thái chi trả:'}</strong>{' '}
                {isPaid ? (
                  <span className={styles.paidText}>
                    {isEn ? 'Successfully transferred' : 'Đã chuyển khoản thành công'} {payroll.paidAt ? `(${new Date(payroll.paidAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN')})` : ''}
                  </span>
                ) : (
                  <span className={styles.pendingText}>{isEn ? 'Awaiting Accountant payment execution' : 'Đang chờ Kế toán duyệt lệnh'}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* MODAL BOTTOM ACTION (ACCOUNTANT) */}
        {!isPaid && isAccountant && (
          <div className={styles.modalFooter}>
            <div className={styles.footerNotice}>
              {isEn ? 'Accountant is responsible for reconciling beneficiary bank details prior to deducting Payroll Reserve Fund.' : 'Kế toán chịu trách nhiệm đối soát thông tin tài khoản trước khi xác nhận trích tiền từ Quỹ lương.'}
            </div>
            <button
              className={styles.payNowBtn}
              onClick={handleOpenPayModal}
            >
              <DollarSign size={18} />
              <span>{isEn ? `Disburse Salary ${formatVnd(payroll.netSalary)}` : `Chi Trả Lương ${formatVnd(payroll.netSalary)}`}</span>
            </button>
          </div>
        )}
      </div>

      {/* POPUP XÁC NHẬN CHI TRẢ & TRỪ QUỸ LƯƠNG */}
      {isPayModalOpen && (
        <PaySalaryModal
          payroll={payroll}
          onClose={() => setIsPayModalOpen(false)}
          onSuccess={() => {
            setIsPayModalOpen(false);
            if (onPaymentSuccess) onPaymentSuccess();
          }}
        />
      )}
    </div>
  );
};
