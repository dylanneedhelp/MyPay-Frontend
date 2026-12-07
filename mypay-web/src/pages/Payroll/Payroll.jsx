import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../components/Card/Card';
import {
  DollarSign,
  Download,
  CheckCircle,
  Zap,
  Search,
  Eye,
  CheckSquare,
  Clock,
  Landmark,
  RefreshCw,
  CreditCard
} from 'lucide-react';
import { PayslipModal } from '../../components/Payroll/PayslipModal';
import { PaySalaryModal } from '../../components/Payroll/PaySalaryModal';
import { PayrollApproveModal } from '../../components/Payroll/PayrollApproveModal';
import { InteractiveKpiValue } from '../../components/InteractiveKpiValue/InteractiveKpiValue';
import { Sparkline } from '../../components/Sparkline/Sparkline';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import styles from './Payroll.module.scss';

export const Payroll = () => {
  const { role } = useAuth();
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const isEn = language === 'en';

  const isAdmin = role?.includes('ADMIN');
  const isAccountant = role?.includes('ACCOUNTANT');

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  const [overview, setOverview] = useState(null);
  const [payrollFundBalance, setPayrollFundBalance] = useState(null);
  const [payrollFundTrend, setPayrollFundTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [approving, setApproving] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedPaySalary, setSelectedPaySalary] = useState(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);

  const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);

  const fetchFundBalance = async () => {
    try {
      const res = await api.get(API_ENDPOINTS.TRANSACTION_CASHFLOW_SUMMARY);
      if (res.data?.data?.payrollFundBalance !== undefined) {
        setPayrollFundBalance(res.data.data.payrollFundBalance);
      }
      if (res.data?.data?.payrollFundBalanceTrend) {
        setPayrollFundTrend(res.data.data.payrollFundBalanceTrend);
      }
    } catch (err) {
      console.error('Lỗi lấy số dư quỹ lương:', err);
    }
  };

  const fetchPayroll = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(API_ENDPOINTS.PAYROLL.OVERVIEW(selectedMonth, selectedYear));
      if (res.data?.code === 200) {
        setOverview(res.data.data);
      }
    } catch (err) {
      console.error('Lỗi lấy dữ liệu bảng lương:', err);
      setOverview(null);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchPayroll();
    fetchFundBalance();
  }, [fetchPayroll]);

  // Handle Calculate Payroll
  const handleCalculate = async () => {
    if (!window.confirm(isEn 
      ? `Confirm automated salary computation for all active staff in period ${selectedMonth}/${selectedYear}?` 
      : `Xác nhận tính toán tự động toàn bộ bảng lương tháng ${selectedMonth}/${selectedYear}?`)) {
      return;
    }

    try {
      setCalculating(true);
      const res = await api.post(API_ENDPOINTS.PAYROLL.CALCULATE, {
        month: selectedMonth,
        year: selectedYear
      });
      alert(isEn 
        ? `Successfully calculated payroll for ${res.data?.data?.length || 0} employees!` 
        : `Đã tính toán thành công cho ${res.data?.data?.length || 0} nhân sự!`);
      await fetchPayroll();
    } catch (err) {
      console.error('Lỗi tính lương:', err);
      alert(err.response?.data?.message || (isEn ? 'Error occurred during payroll calculation' : 'Có lỗi xảy ra khi tính lương'));
    } finally {
      setCalculating(false);
    }
  };

  // Handle Approve All (Admin) - Mở modal xác nhận trọng yếu
  const handleApproveAll = () => {
    setIsApproveModalOpen(true);
  };

  // Handle Export Excel
  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const response = await api.get(API_ENDPOINTS.PAYROLL.EXPORT_EXCEL(selectedMonth, selectedYear), {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Bang_Luong_MyPay_Thang_${selectedMonth}_${selectedYear}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Lỗi xuất Excel:', err);
      alert(isEn ? 'Cannot download payroll Excel file.' : 'Không thể tải file Excel bảng lương.');
    } finally {
      setExporting(false);
    }
  };

  const handleOpenPayslip = (payroll) => {
    setSelectedPayroll(payroll);
    setIsModalOpen(true);
  };

  const handleClosePayslip = () => {
    setSelectedPayroll(null);
    setIsModalOpen(false);
  };

  const handlePaymentSuccess = () => {
    handleClosePayslip();
    fetchPayroll();
    fetchFundBalance();
  };

  // Format currency
  const formatVnd = (val) => {
    return (val || 0).toLocaleString('vi-VN') + ' ₫';
  };

  // Filter list
  const payrolls = overview?.payrolls || [];
  const filteredPayrolls = payrolls.filter(p => {
    if (selectedDept !== 'ALL' && p.department !== selectedDept) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (p.employeeName && p.employeeName.toLowerCase().includes(q)) ||
      (p.employeeId && p.employeeId.toLowerCase().includes(q)) ||
      (p.department && p.department.toLowerCase().includes(q))
    );
  });

  return (
    <div className={styles.payrollPage}>
      {/* 1. FINANCIAL KPI CARDS (HERO HIERARCHY + AUTO-RESIZING) */}
      <div className={styles.kpiGrid}>
        <Card className={`${styles.kpiCard} ${styles.heroKpiCard}`}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Total Monthly Net Payroll' : 'Tổng Quỹ Lương Net Tháng'}</span>
            <DollarSign size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={overview?.totalNetSalary || 0}
              isCurrency={true}
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Company-wide net take-home salary disbursement' : 'Tổng quỹ lương thực lĩnh toàn công ty'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  overview?.netSalaryTrend && overview.netSalaryTrend.length >= 2
                    ? overview.netSalaryTrend
                    : [Number(overview?.totalNetSalary || 0), Number(overview?.totalNetSalary || 0)]
                }
                color={isDark ? '#d3fb52' : '#0f172a'}
                width={64}
                height={24}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>
            {isEn ? `Company-wide take-home transfers (${selectedMonth}/${selectedYear})` : `Thực lĩnh chuyển khoản toàn công ty (Tháng ${selectedMonth}/${selectedYear})`}
          </div>
        </Card>

        <Card className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Total KPI Bonus Earned' : 'Tổng Thưởng KPI Phát Sinh'}</span>
            <Zap size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={overview?.totalKpiBonus || 0}
              isCurrency={true}
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Total productivity commissions for employees' : 'Tổng tiền thưởng KPI nhân viên'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  overview?.kpiBonusTrend && overview.kpiBonusTrend.length >= 2
                    ? overview.kpiBonusTrend
                    : [Number(overview?.totalKpiBonus || 0), Number(overview?.totalKpiBonus || 0)]
                }
                color={isDark ? '#9ba1b0' : '#64748b'}
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>{isEn ? 'Underwriting, approval & disbursement' : 'Thẩm định, duyệt vay & giải ngân'}</div>
        </Card>

        <Card className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Pending Approval' : 'Phiếu Lương Chờ Duyệt'}</span>
            <Clock size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={overview?.pendingApprovalCount || 0}
              isCurrency={false}
              suffix={isEn ? ' slips' : ' phiếu'}
              color={(overview?.pendingApprovalCount || 0) > 0 ? '#f59e0b' : (isDark ? '#f4f5f8' : '#14151c')}
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Payslips awaiting Board of Directors authorization' : 'Phiếu lương cần Ban Giám Đốc phê duyệt'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  overview?.pendingApprovalTrend && overview.pendingApprovalTrend.length >= 2
                    ? overview.pendingApprovalTrend
                    : [Number(overview?.pendingApprovalCount || 0), Number(overview?.pendingApprovalCount || 0)]
                }
                color={(overview?.pendingApprovalCount || 0) > 0 ? '#f59e0b' : '#10b981'}
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>{isEn ? 'Awaiting Director sign-off' : 'Cần Ban Giám Đốc xác nhận'}</div>
        </Card>

        <Card className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Paid Payslips' : 'Phiếu Đã Thanh Toán'}</span>
            <CheckCircle size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={overview?.paidCount || 0}
              isCurrency={false}
              suffix={` / ${payrolls.length}`}
              color="#10b981"
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Successfully disbursed payslip count' : 'Số phiếu lương đã thanh toán thành công'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  overview?.paidCountTrend && overview.paidCountTrend.length >= 2
                    ? overview.paidCountTrend
                    : [Number(overview?.paidCount || 0), Number(overview?.paidCount || 0)]
                }
                color="#10b981"
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>{isEn ? 'Accountant disbursement executed' : 'Kế toán đã hoàn tất chuyển khoản'}</div>
        </Card>

        <Card className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Payroll Fund Balance (PAYROLL_FUND)' : 'Số Dư Quỹ Lương (PAYROLL_FUND)'}</span>
            <Landmark size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={payrollFundBalance !== null ? payrollFundBalance : 0}
              isCurrency={true}
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Available liquidity in PAYROLL_FUND pool' : 'Số dư khả dụng trong PAYROLL_FUND'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  payrollFundTrend && payrollFundTrend.length >= 2
                    ? payrollFundTrend
                    : [Number(payrollFundBalance || 0), Number(payrollFundBalance || 0)]
                }
                color={isDark ? '#9ba1b0' : '#64748b'}
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>{isEn ? 'Liquidity ready for disbursement' : 'Hạn mức sẵn sàng giải ngân'}</div>
        </Card>
      </div>

      {/* 2. MAIN CARD & TOOLBAR */}
      <Card className={styles.mainCard}>
        <div className={styles.cardToolbar}>
          <div className={styles.periodSelectors}>
            <div className={styles.selectWrapper}>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className={styles.customSelect}
              >
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>{isEn ? `Month ${i + 1}` : `Tháng ${i + 1}`}</option>
                ))}
              </select>
            </div>

            <div className={styles.selectWrapper}>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className={styles.customSelect}
              >
                <option value={2026}>{isEn ? 'Year 2026' : 'Năm 2026'}</option>
                <option value={2025}>{isEn ? 'Year 2025' : 'Năm 2025'}</option>
              </select>
            </div>

            <div className={styles.selectWrapper}>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className={styles.customSelect}
              >
                <option value="ALL">{isEn ? 'All Departments' : 'Tất cả phòng ban'}</option>
                <option value="Phòng Thẩm Định">{isEn ? 'Underwriting Dept' : 'Phòng Thẩm Định'}</option>
                <option value="Phòng Kế Toán">{isEn ? 'Accounting Dept' : 'Phòng Kế Toán'}</option>
                <option value="Phòng Điều Hành">{isEn ? 'Operations Dept' : 'Phòng Điều Hành'}</option>
                <option value="Phòng Tín Dụng">{isEn ? 'Credit Dept' : 'Phòng Tín Dụng'}</option>
              </select>
            </div>

            <div className={styles.searchBox}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="text"
                placeholder={isEn ? 'Search staff...' : 'Tìm nhân viên...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>

          <div className={styles.toolbarActions}>
            {isAdmin && (
              <>
                <button
                  className={styles.calculateBtn}
                  onClick={handleCalculate}
                  disabled={calculating}
                  title={isEn ? 'Automatically compute payroll from actual attendance' : 'Tính lương tự động từ dữ liệu thực tế'}
                >
                  <Zap size={16} />
                  <span>{calculating ? (isEn ? 'Computing...' : 'Đang tính...') : (isEn ? 'Auto Calculate' : 'Tính Lương Tự Động')}</span>
                </button>

                {(overview?.pendingApprovalCount || 0) > 0 && (
                  <button
                    className={styles.approveAllBtn}
                    onClick={handleApproveAll}
                    disabled={approving}
                  >
                    <CheckSquare size={16} />
                    <span>{approving ? (isEn ? 'Approving...' : 'Đang duyệt...') : (isEn ? 'Approve All' : 'Duyệt Tất Cả')}</span>
                  </button>
                )}
              </>
            )}

            <button
              className={styles.exportBtn}
              onClick={handleExportExcel}
              disabled={exporting || payrolls.length === 0}
              title={isEn ? 'Export payroll to Excel .xlsx' : 'Xuất bảng lương ra Excel .xlsx'}
            >
              <Download size={16} />
              <span>{exporting ? (isEn ? 'Exporting...' : 'Đang tải...') : (isEn ? 'Export Excel' : 'Xuất Excel')}</span>
            </button>

            <button
              className={styles.refreshBtn}
              onClick={fetchPayroll}
              disabled={loading}
              title={isEn ? 'Refresh payroll table' : 'Làm mới bảng lương'}
            >
              <RefreshCw size={16} className={loading ? styles.spinning : ''} />
            </button>
          </div>
        </div>

        {/* 3. PAYROLL TABLE */}
        {loading ? (
          <div className={styles.skeletonBox}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={styles.skeletonRow}></div>
            ))}
          </div>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{isEn ? 'Staff ID' : 'Mã NV'}</th>
                  <th>{isEn ? 'Full Name' : 'Họ và Tên'}</th>
                  <th>{isEn ? 'Department' : 'Phòng Ban'}</th>
                  <th className={styles.textRight}>{isEn ? 'Base Pay' : 'Lương CB'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Work Days' : 'Công TT'}</th>
                  <th className={styles.textRight}>{isEn ? 'Allowances' : 'Phụ Cấp'}</th>
                  <th className={styles.textCenter}>{isEn ? 'KPI Tasks' : 'KPI Task'}</th>
                  <th className={styles.textRight}>{isEn ? 'KPI Bonus' : 'Thưởng KPI'}</th>
                  <th className={styles.textRight}>{isEn ? 'Gross Pay' : 'Thu Nhập Gross'}</th>
                  <th className={styles.textRight}>{isEn ? 'Deductions' : 'Giảm Trừ'}</th>
                  <th className={styles.textRight}>{isEn ? 'Net Pay' : 'Lương Net'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Status' : 'Trạng Thái'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayrolls.length > 0 ? (
                  filteredPayrolls.map((p) => (
                    <tr
                      key={p.id}
                      className={styles.clickableRow}
                      onClick={() => handleOpenPayslip(p)}
                    >
                      <td className={styles.fw600}>
                        {p.employeeId ? p.employeeId.substring(0, 8) : 'N/A'}
                      </td>
                      <td>
                        <div className={styles.userCell}>
                          {p.avatar ? (
                            <img src={p.avatar} alt={p.employeeName} className={styles.avatarImg} />
                          ) : (
                            <div className={styles.avatarFallback}>
                              {p.employeeName ? p.employeeName.charAt(0).toUpperCase() : 'NV'}
                            </div>
                          )}
                          <div>
                            <div className={styles.userName}>{p.employeeName}</div>
                            <div className={styles.userRole}>{p.role}</div>
                          </div>
                        </div>
                      </td>
                      <td>{p.department}</td>
                      <td className={styles.textRight}>{formatVnd(p.baseSalary)}</td>
                      <td className={styles.textCenter}>
                        <strong>{p.actualWorkDays}</strong>/{p.standardWorkDays}
                      </td>
                      <td className={styles.textRight}>{formatVnd(p.allowanceAmount)}</td>
                      <td className={styles.textCenter}>
                        <span className={styles.kpiTaskBadge}>{p.kpiTasksCount || 0}</span>
                      </td>
                      <td className={`${styles.textRight} ${styles.kpiBonusText}`}>
                        +{formatVnd(p.kpiBonusAmount)}
                      </td>
                      <td className={styles.textRight}>{formatVnd(p.grossSalary)}</td>
                      <td className={`${styles.textRight} ${styles.deductText}`}>
                        -{formatVnd(p.deductionAmount)}
                      </td>
                      <td className={`${styles.textRight} ${styles.netSalaryText}`}>
                        {formatVnd(p.netSalary)}
                      </td>
                      <td className={styles.textCenter}>
                        <span className={`${styles.statusBadge} ${styles['status_' + (p.paymentStatus || 'PENDING')]}`}>
                          {p.paymentStatus === 'PAID' && (isEn ? 'PAID' : 'ĐÃ TRẢ')}
                          {p.paymentStatus === 'APPROVED' && (isEn ? 'APPROVED' : 'ĐÃ DUYỆT')}
                          {p.paymentStatus === 'PENDING_APPROVAL' && (isEn ? 'PENDING' : 'CHỜ DUYỆT')}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="12" className={styles.emptyText}>
                      {isEn 
                        ? `No payroll records for ${selectedMonth}/${selectedYear}. Click ⚡ Auto Calculate to generate.` 
                        : `Chưa có bảng lương tháng ${selectedMonth}/${selectedYear}. Bấm ⚡ Tính Lương Tự Động để khởi tạo.`}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* PAYSLIP MODAL */}
      {isModalOpen && selectedPayroll && (
        <PayslipModal
          payroll={selectedPayroll}
          onClose={handleClosePayslip}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      {/* PAY SALARY MODAL (ACCOUNTANT DISBURSEMENT) */}
      {isPayModalOpen && selectedPaySalary && (
        <PaySalaryModal
          payroll={selectedPaySalary}
          onClose={() => {
            setIsPayModalOpen(false);
            setSelectedPaySalary(null);
          }}
          onSuccess={() => {
            setIsPayModalOpen(false);
            setSelectedPaySalary(null);
            fetchPayroll();
          }}
        />
      )}

      {/* ADMIN APPROVE ALL PAYROLL MODAL */}
      {isApproveModalOpen && (
        <PayrollApproveModal
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          overview={overview}
          payrollFundBalance={payrollFundBalance}
          onClose={() => setIsApproveModalOpen(false)}
          onSuccess={() => {
            fetchPayroll();
          }}
        />
      )}
    </div>
  );
};
