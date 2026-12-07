import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  ArrowUpRight,
  ArrowDownLeft,
  Layers,
  Wallet,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Building,
  Landmark,
  TrendingUp,
  Calendar,
  Download
} from 'lucide-react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import {
  InteractiveKpiValue,
  formatCurrencyCompact,
  formatCurrencyFull,
  formatNumberCompact
} from '../../components/InteractiveKpiValue/InteractiveKpiValue';
import { Sparkline } from '../../components/Sparkline/Sparkline';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { TransactionReceiptModal } from './TransactionReceiptModal';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import styles from './Transactions.module.scss';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';

const HeroChartTooltip = ({ active, payload, isCurrency, title, accentColor }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className={styles.heroTooltip}>
        <div className={styles.tooltipHeader}>
          <span className={styles.tooltipDate}>{item.fullDate}</span>
          <span className={styles.tooltipTitle}>{title}</span>
        </div>
        <div className={styles.tooltipValueRow}>
          <span className={styles.tooltipDot} style={{ background: accentColor }} />
          <span className={styles.tooltipValue}>
            {isCurrency ? formatCurrencyFull(item.value) : `${Number(item.value).toLocaleString(isEn ? 'en-US' : 'vi-VN')} ${isEn ? 'transactions' : 'giao dịch'}`}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export const Transactions = () => {
  const { isDark } = useTheme();
  const { language, t } = useLanguage();
  const isEn = language === 'en';

  // Data states
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    totalTransactions: 0,
    totalDisbursed: 0,
    totalRepaid: 0,
    totalTopUp: 0,
    totalWithdraw: 0,
    totalFeeRevenue: 0,
    loanFundBalance: 0,
    revenueAccountBalance: 0,
    payrollFundBalance: 0,
    fundStatus: 'SAFE'
  });

  // UI / Loading states
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);

  // Filter states
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [transactionType, setTransactionType] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Pagination states
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Modal state
  const [selectedTx, setSelectedTx] = useState(null);
  const [exporting, setExporting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedKeyword(keyword);
      setPage(0); // Reset về trang 0 khi thay đổi từ khóa
    }, 400);
    return () => clearTimeout(handler);
  }, [keyword]);

  // Fetch Cashflow Summary (Thống kê dòng tiền)
  const fetchSummary = async () => {
    try {
      setSummaryLoading(true);
      const res = await api.get(API_ENDPOINTS.TRANSACTION_CASHFLOW_SUMMARY);
      if (res.data?.data) {
        setSummary(res.data.data);
      }
    } catch (err) {
      console.error('Lỗi lấy thống kê dòng tiền:', err);
    } finally {
      setSummaryLoading(false);
    }
  };

  // Fetch Transactions List (Sổ cái giao dịch)
  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, size };
      if (debouncedKeyword.trim()) params.keyword = debouncedKeyword.trim();
      if (transactionType !== 'ALL') params.transactionType = transactionType;
      if (status !== 'ALL') params.status = status;
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;

      const res = await api.get(API_ENDPOINTS.TRANSACTIONS, { params });
      if (res.data?.data) {
        setTransactions(res.data.data.content || []);
        setTotalPages(res.data.data.totalPages || 0);
        setTotalElements(res.data.data.totalElements || 0);
      } else {
        setTransactions([]);
        setTotalPages(0);
        setTotalElements(0);
      }
    } catch (err) {
      console.error('Lỗi tải sổ cái giao dịch:', err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [page, size, debouncedKeyword, transactionType, status, fromDate, toDate]);

  useEffect(() => {
    fetchSummary();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleResetFilters = () => {
    setKeyword('');
    setDebouncedKeyword('');
    setTransactionType('ALL');
    setStatus('ALL');
    setFromDate('');
    setToDate('');
    setPage(0);
  };

  // Xuất sổ cái ra file Excel (.xlsx) chuẩn nghiệp vụ tài chính
  const handleExportExcel = async () => {
    try {
      setExporting(true);
      const params = {};
      if (debouncedKeyword.trim()) params.keyword = debouncedKeyword.trim();
      if (transactionType !== 'ALL') params.transactionType = transactionType;
      if (status !== 'ALL') params.status = status;
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;

      const response = await api.get(API_ENDPOINTS.TRANSACTION_EXPORT_EXCEL, {
        params,
        responseType: 'blob'
      });

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const dateStr = new Date().toISOString().slice(0, 10);
      link.setAttribute('download', `So_Cai_Giao_Dich_${dateStr}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Lỗi khi xuất file Excel sổ cái:', err);
      alert(isEn ? 'Cannot export Excel file. Please check system connection.' : 'Không thể xuất file Excel. Vui lòng kiểm tra kết nối hệ thống.');
    } finally {
      setExporting(false);
    }
  };

  // Mở modal biên lai với dữ liệu đối soát 2 đầu chi tiết
  const handleOpenReceipt = async (tx) => {
    try {
      const res = await api.get(API_ENDPOINTS.TRANSACTION_DETAIL(tx.id));
      if (res.data?.data) {
        setSelectedTx(res.data.data);
      } else {
        setSelectedTx(tx);
      }
    } catch (err) {
      console.warn('Fallback sử dụng tx cơ bản:', err);
      setSelectedTx(tx);
    }
  };

  const formatCurrency = formatCurrencyFull;

  const formatDateTime = (isoString) => {
    if (!isoString) return '--';
    try {
      const d = new Date(isoString);
      return d.toLocaleString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  const getTypeBadgeClass = (type) => {
    switch (type) {
      case 'LOAN_DISBURSEMENT': return styles.typeDisburse;
      case 'LOAN_REPAYMENT': return styles.typeRepay;
      case 'TOP_UP': return styles.typeTopUp;
      case 'WITHDRAW': return styles.typeWithdraw;
      case 'TRANSFER': return styles.typeTransfer;
      case 'SALARY_PAYMENT': return styles.typeDisburse;
      default: return styles.typeDefault;
    }
  };

  const getTypeLabel = (type) => {
    if (isEn) {
      switch (type) {
        case 'LOAN_DISBURSEMENT': return 'Disbursement';
        case 'LOAN_REPAYMENT': return 'Repayment';
        case 'TOP_UP': return 'Top-up';
        case 'WITHDRAW': return 'Withdrawal';
        case 'TRANSFER': return 'Transfer';
        case 'SALARY_PAYMENT': return 'Payroll Payout';
        default: return type || '--';
      }
    }
    switch (type) {
      case 'LOAN_DISBURSEMENT': return 'Giải ngân';
      case 'LOAN_REPAYMENT': return 'Thu nợ';
      case 'TOP_UP': return 'Nạp tiền';
      case 'WITHDRAW': return 'Rút tiền';
      case 'TRANSFER': return 'Chuyển tiền';
      case 'SALARY_PAYMENT': return 'Chi trả lương NV';
      default: return type || '--';
    }
  };

  const getStatusBadgeClass = (st) => {
    switch (st) {
      case 'SUCCESS': return styles.statusSuccess;
      case 'PENDING': return styles.statusPending;
      case 'FAILED': return styles.statusFailed;
      default: return styles.statusDefault;
    }
  };

  const getStatusLabel = (st) => {
    if (isEn) {
      switch (st) {
        case 'SUCCESS': return 'Success';
        case 'PENDING': return 'Pending';
        case 'FAILED': return 'Failed';
        default: return st || '--';
      }
    }
    switch (st) {
      case 'SUCCESS': return 'Thành công';
      case 'PENDING': return 'Đang xử lý';
      case 'FAILED': return 'Thất bại';
      default: return st || '--';
    }
  };

  // Active Hero Metric Key for Asymmetrical KPI Showcase
  const [activeHeroKey, setActiveHeroKey] = useState('REVENUE');

  // Định nghĩa toàn bộ 7 KPI Metrics với dữ liệu trực tiếp, icon, màu sắc và diễn giải chi tiết
  const ALL_METRICS = useMemo(() => [
    {
      id: 'REVENUE',
      title: isEn ? 'Fee & Interest Revenue' : 'Doanh thu phí & lãi',
      tag: 'REVENUE_ACCOUNT',
      label: isEn ? 'RECOGNIZED REVENUE' : 'LỢI NHUẬN GHI NHẬN',
      value: summary.totalFeeRevenue ?? 0,
      isCurrency: true,
      icon: DollarSign,
      color: isDark ? '#ffffff' : '#10b981',
      accentBg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(16, 185, 129, 0.12)',
      trend: (summary.feeRevenueTrend && summary.feeRevenueTrend.length > 0) ? summary.feeRevenueTrend : [0, 0, 0, 0, 0, 0, 0],
      subLabel: isEn ? 'Revenue Account (REVENUE_ACCOUNT)' : 'Tài khoản Doanh thu (REVENUE_ACCOUNT)',
      subValue: summary.revenueAccountBalance ?? 0,
      subIsCurrency: true,
      statusText: isEn ? 'Positive net growth' : 'Tăng trưởng thực dương',
      details: isEn ? 'Automated ledger of interest collections and service fees' : 'Lãi vay thu hồi & phí dịch vụ sàn hạch toán tự động'
    },
    {
      id: 'LOAN_FUND',
      title: isEn ? 'Loan Fund Balance' : 'Số dư Quỹ Cho Vay',
      tag: 'LOAN_FUND',
      label: isEn ? 'AVAILABLE DISBURSEMENT POOL' : 'QUỸ GIẢI NGÂN KHẢ DỤNG',
      value: summary.loanFundBalance ?? 0,
      isCurrency: true,
      icon: Building,
      color: isDark ? '#34d399' : '#059669',
      accentBg: isDark ? 'rgba(52, 211, 153, 0.15)' : 'rgba(5, 150, 105, 0.12)',
      trend: (summary.loanFundBalanceTrend && summary.loanFundBalanceTrend.length > 0) ? summary.loanFundBalanceTrend : [0, 0, 0, 0, 0, 0, 0],
      subLabel: isEn ? 'Fund Liquidity Status' : 'Trạng thái thanh khoản quỹ',
      subValue: summary.fundStatus === 'SAFE' ? (isEn ? 'Safe Liquidity' : 'Thanh khoản đảm bảo') : (isEn ? 'Liquidity Alert' : 'Cảnh báo thanh khoản'),
      subIsCurrency: false,
      statusText: summary.fundStatus === 'SAFE' ? (isEn ? 'Safe Liquidity' : 'Thanh khoản an toàn') : (isEn ? 'Capital Replenishment Needed' : 'Cần bổ sung nguồn vốn'),
      details: isEn ? 'Loan capital reserve pool, replenished when borrowers repay' : 'Quỹ nguồn giải ngân khoản vay, được hoàn vốn khi người vay trả nợ'
    },
    {
      id: 'PAYROLL_FUND',
      title: isEn ? 'Payroll Reserve Fund' : 'Số dư Quỹ Lương',
      tag: 'PAYROLL_FUND',
      label: isEn ? 'PAYROLL & OPEX RESERVE' : 'QUỸ LƯƠNG & VẬN HÀNH',
      value: summary.payrollFundBalance ?? 0,
      isCurrency: true,
      icon: Landmark,
      color: isDark ? '#a78bfa' : '#7c3aed',
      accentBg: isDark ? 'rgba(167, 139, 250, 0.15)' : 'rgba(124, 58, 237, 0.1)',
      trend: (summary.payrollFundBalanceTrend && summary.payrollFundBalanceTrend.length > 0) ? summary.payrollFundBalanceTrend : [0, 0, 0, 0, 0, 0, 0],
      subLabel: isEn ? 'Staff Reserves' : 'Chi phí nhân sự tháng',
      subValue: isEn ? 'Ready for Payroll & KPI' : 'Sẵn sàng chi trả lương & KPI',
      subIsCurrency: false,
      statusText: isEn ? 'Payroll Guaranteed' : 'Đảm bảo chi trả lương',
      details: isEn ? 'Corporate operations pool, dedicated for payroll & KPI payouts' : 'Quỹ chi phí vận hành doanh nghiệp, hạch toán lương & thưởng KPI định kỳ'
    },
    {
      id: 'TOTAL_TX',
      title: isEn ? 'Total Transactions' : 'Tổng giao dịch',
      tag: isEn ? 'SYSTEM-WIDE' : 'TOÀN HỆ THỐNG',
      label: isEn ? 'DOUBLE-ENTRY AUDIT ENTRIES' : 'BẢN GHI ĐỐI SOÁT SỔ CÁI',
      value: summary.totalTransactions ?? 0,
      isCurrency: false,
      icon: Layers,
      color: isDark ? '#38bdf8' : '#0284c7',
      accentBg: isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(2, 132, 199, 0.12)',
      trend: (summary.transactionsTrend && summary.transactionsTrend.length > 0) ? summary.transactionsTrend : [0, 0, 0, 0, 0, 0, 0],
      subLabel: isEn ? 'Ledger Traffic Density' : 'Mật độ giao dịch sàn',
      subValue: 'Real-time Transaction Logging',
      subIsCurrency: false,
      statusText: isEn ? 'Ledger Engine Operational' : 'Hệ thống hạch toán ổn định',
      details: isEn ? 'Strict two-sided debit/credit ledger records without discrepancies' : 'Ghi nhận toàn bộ biến động tiền tệ 2 đầu debit/credit không sai lệch'
    },
    {
      id: 'TOP_UP',
      title: isEn ? 'Total Wallet Deposits' : 'Tổng nạp ví',
      tag: isEn ? 'CASH INFLOW' : 'DÒNG TIỀN NẠP VÀO',
      label: isEn ? 'LIQUIDITY INFLOW' : 'THANH KHOẢN TĂNG TRƯỞNG',
      value: summary.totalTopUp ?? 0,
      isCurrency: true,
      icon: Wallet,
      color: '#16a34a',
      accentBg: '#dcfce7',
      trend: (summary.topUpTrend && summary.topUpTrend.length > 0) ? summary.topUpTrend : [0, 0, 0, 0, 0, 0, 0],
      subLabel: isEn ? 'Bank Transfer Source' : 'Nguồn tiền từ Ngân hàng',
      subValue: isEn ? 'Via Interbank Gateway' : 'Nạp qua cổng thanh toán liên ngân hàng',
      subIsCurrency: false,
      statusText: isEn ? 'Positive Capital Inflow' : 'Dòng tiền vào dương',
      details: isEn ? 'Capital loaded from customer linked bank accounts into digital wallets' : 'Tiền gửi từ tài khoản ngân hàng liên kết của khách hàng vào ví điện tử'
    },
    {
      id: 'DISBURSE',
      title: isEn ? 'Total Capital Disbursed' : 'Tổng vốn giải ngân',
      tag: isEn ? 'CASH OUTFLOW' : 'DÒNG TIỀN CHI RA',
      label: isEn ? 'CONSUMER CREDIT ISSUANCE' : 'CẤP VỐN VAY TIÊU DÙNG',
      value: summary.totalDisbursed ?? 0,
      isCurrency: true,
      icon: ArrowUpRight,
      color: '#d97706',
      accentBg: '#fef3c7',
      trend: (summary.disbursedTrend && summary.disbursedTrend.length > 0) ? summary.disbursedTrend : [0, 0, 0, 0, 0, 0, 0],
      subLabel: isEn ? 'Capital Injected to Market' : 'Hạn mức đã bơm vào thị trường',
      subValue: isEn ? 'Interest Accruing' : 'Sinh lãi theo hợp đồng tín dụng',
      subIsCurrency: false,
      statusText: isEn ? 'Credit Capital Circulating' : 'Vốn vay đang lưu thông',
      details: isEn ? 'Disbursed credit line funds sent from Loan Fund into borrower wallets' : 'Dòng tiền cấp vốn vay thành công từ Quỹ Cho Vay sang Ví người vay'
    },
    {
      id: 'REPAY',
      title: isEn ? 'Principal Collected' : 'Tổng thu hồi nợ',
      tag: isEn ? 'CASH RECOVERY' : 'DÒNG TIỀN THU VỀ',
      label: isEn ? 'PRINCIPAL & INTEREST RECOVERY' : 'HOÀN VỐN GỐC & LÃI',
      value: summary.totalRepaid ?? 0,
      isCurrency: true,
      icon: ArrowDownLeft,
      color: '#2563eb',
      accentBg: '#dbeafe',
      trend: (summary.repaidTrend && summary.repaidTrend.length > 0) ? summary.repaidTrend : [0, 0, 0, 0, 0, 0, 0],
      subLabel: isEn ? 'Debt Recovery Performance' : 'Hiệu quả thu hồi nợ',
      subValue: isEn ? 'Preserving Capital Velocity' : 'Bảo toàn quỹ vốn quay vòng',
      subIsCurrency: false,
      statusText: isEn ? 'High Collection Efficiency' : 'Thu hồi nợ hiệu quả',
      details: isEn ? 'Customer periodic repayment flows of principal and accrued interest' : 'Dòng tiền khách hàng thanh toán dư nợ gốc và lãi định kỳ theo lịch trả nợ'
    }
  ], [summary, isEn, isDark]);

  const activeHero = useMemo(() => {
    return ALL_METRICS.find((m) => m.id === activeHeroKey) || ALL_METRICS[0];
  }, [ALL_METRICS, activeHeroKey]);

  const secondaryCards = useMemo(() => {
    return ALL_METRICS.filter((m) => m.id !== activeHero.id);
  }, [ALL_METRICS, activeHero.id]);

  const HeroIcon = activeHero?.icon || DollarSign;

  // Chuẩn bị dữ liệu chuỗi thời gian 7 ngày cho biểu đồ đường cong của thẻ Hero
  const chartData = useMemo(() => {
    const trend = activeHero.trend || [0, 0, 0, 0, 0, 0, 0];
    const today = new Date();
    return trend.map((val, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (trend.length - 1 - idx));
      const dayStr = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      const isToday = idx === trend.length - 1;
      return {
        dayIndex: idx,
        dateLabel: isToday ? (isEn ? 'Today' : 'Hôm nay') : dayStr,
        fullDate: `${d.toLocaleDateString(isEn ? 'en-US' : 'vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })}`,
        value: Number(val) || 0,
      };
    });
  }, [activeHero, isEn]);

  const chartStats = useMemo(() => {
    const values = chartData.map(d => d.value);
    const maxVal = values.length ? Math.max(...values) : 0;
    const minVal = values.length ? Math.min(...values) : 0;
    const sumVal = values.reduce((a, b) => a + b, 0);
    const avgVal = values.length ? Math.round(sumVal / values.length) : 0;
    return { maxVal, minVal, avgVal, sumVal };
  }, [chartData]);

  const heroAccentColor = isDark && (activeHero.color === '#14151c' || activeHero.color === '#0f172a')
    ? '#d3fb52'
    : (activeHero.color === '#14151c' ? '#10b981' : activeHero.color);

  return (
    <div className={styles.container}>
      {/* Top Action Toolbar (Không duplicate title với DashboardLayout) */}
      <div className={styles.topActionBar}>
        <div className={styles.activeHeroHint}>
          <span className={styles.pulseDot} />
          <span>{isEn ? 'Real-time Cash Flow Control Panel • Select any card on the right to switch focus analytics' : 'Bảng điều khiển dòng tiền real-time • Chọn thẻ bất kỳ bên phải để đổi tiêu điểm phân tích'}</span>
        </div>
        <div className={styles.headerActions}>
          <button
            onClick={handleExportExcel}
            disabled={exporting}
            className={styles.exportBtn}
            title={isEn ? 'Export filtered transactions to Excel (.xlsx)' : 'Xuất toàn bộ danh sách giao dịch đang lọc ra file Excel (.xlsx)'}
          >
            <Download size={16} /> {exporting ? (isEn ? 'Exporting Excel...' : 'Đang xuất Excel...') : (isEn ? 'Export Excel' : 'Xuất Excel')}
          </button>
          <Button variant="secondary" onClick={() => { fetchSummary(); fetchTransactions(); }} className={styles.refreshBtn}>
            <RefreshCw size={16} className={loading ? styles.spinning : ''} /> {isEn ? 'Refresh' : 'Làm mới'}
          </Button>
        </div>
      </div>

      {/* Dynamic Asymmetrical KPI Showcase with Interactive Swap */}
      <div className={styles.kpiShowcaseWrapper}>
        {/* Left: Large Hero Showcase Card */}
        <Card className={styles.heroRevenueCard} key={activeHero.id}>
          <div className={styles.heroTopBadge}>
            <span className={styles.heroBadgeTag}>{activeHero.title}</span>
            <div
              className={styles.heroIconWrap}
              style={{
                color: isDark ? '#ffffff' : heroAccentColor,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : (activeHero.accentBg || '#f4f4f5'),
                borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)'
              }}
            >
              <HeroIcon
                size={19}
                strokeWidth={2.2}
                style={{
                  color: isDark ? '#ffffff' : heroAccentColor,
                  stroke: isDark ? '#ffffff' : heroAccentColor
                }}
              />
            </div>
          </div>
          <div className={styles.heroMainContent}>
            <div className={styles.heroValueHeaderRow}>
              <div>
                <span className={styles.heroValueLabel}>{activeHero.label}</span>
                <div className={styles.heroValueRow}>
                  <InteractiveKpiValue
                    value={activeHero.value}
                    isCurrency={activeHero.isCurrency}
                    loading={summaryLoading}
                    className={styles.heroVal}
                    popoverTitle={`${activeHero.title} ${isEn ? 'exact' : 'chính xác'}`}
                  />
                  <span className={styles.heroTagPill}>{activeHero.tag}</span>
                </div>
              </div>

              {/* 3 Quick Statistics in Hero Card */}
              <div className={styles.heroStatPills}>
                <div className={styles.statPillItem}>
                  <span className={styles.statPillLabel}>{isEn ? '7-Day Total' : 'Tổng 7 ngày'}</span>
                  <span className={styles.statPillVal}>
                    {activeHero.isCurrency ? formatCurrencyCompact(chartStats.sumVal, isEn) : formatNumberCompact(chartStats.sumVal, isEn)}
                  </span>
                </div>
                <div className={styles.statPillItem}>
                  <span className={styles.statPillLabel}>{isEn ? '7-Day Peak' : 'Đỉnh 7 ngày'}</span>
                  <span className={styles.statPillVal}>
                    {activeHero.isCurrency ? formatCurrencyCompact(chartStats.maxVal, isEn) : formatNumberCompact(chartStats.maxVal, isEn)}
                  </span>
                </div>
                <div className={styles.statPillItem}>
                  <span className={styles.statPillLabel}>{isEn ? 'Average' : 'Trung bình'}</span>
                  <span className={styles.statPillVal}>
                    {activeHero.isCurrency ? formatCurrencyCompact(chartStats.avgVal, isEn) : formatNumberCompact(chartStats.avgVal, isEn)}
                  </span>
                </div>
              </div>
            </div>

            {/* Expanded Curved Interactive Area Chart */}
            <div className={styles.heroChartContainer}>
              <div className={styles.heroChartHeader}>
                <span className={styles.heroChartTitle}>
                  {isEn ? 'Trend Fluctuations (Last 7 Days)' : 'Biểu đồ xu hướng biến động (7 ngày gần nhất)'}
                </span>
                <span className={styles.heroChartLiveTag}>
                  <span className={styles.chartLiveDot} style={{ background: heroAccentColor }} />
                  {isEn ? 'Live Data Stream' : 'Dữ liệu trực tiếp'}
                </span>
              </div>
              <div className={styles.heroChartWrapper}>
                <ResponsiveContainer width="100%" height={175}>
                  <AreaChart data={chartData} margin={{ top: 12, right: 10, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`heroGrad-${activeHero.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={heroAccentColor} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={heroAccentColor} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#282a39' : '#f1f5f9'} />
                    <XAxis
                      dataKey="dateLabel"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: isDark ? '#9ba1b0' : '#888888', fontWeight: 500 }}
                      dy={6}
                    />
                    <Tooltip
                      content={
                        <HeroChartTooltip
                          isCurrency={activeHero.isCurrency}
                          title={activeHero.title}
                          accentColor={heroAccentColor}
                        />
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke={heroAccentColor}
                      strokeWidth={3}
                      fill={`url(#heroGrad-${activeHero.id})`}
                      dot={{
                        r: 3.5,
                        fill: isDark ? '#15161e' : '#ffffff',
                        stroke: heroAccentColor,
                        strokeWidth: 2
                      }}
                      activeDot={{
                        r: 6,
                        fill: heroAccentColor,
                        stroke: '#ffffff',
                        strokeWidth: 2.5
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={styles.heroDetailsText}>
              {activeHero.details}
            </div>
          </div>
          <div className={styles.heroFooter}>
            <div className={styles.heroSubMetric}>
              <span className={styles.heroSubLabel}>{activeHero.subLabel}</span>
              <span className={styles.heroSubVal}>
                {summaryLoading ? '...' : (
                  activeHero.subIsCurrency ? (
                    <InteractiveKpiValue
                      value={activeHero.subValue}
                      loading={summaryLoading}
                      className={styles.heroSubValCompact}
                      popoverTitle={activeHero.subLabel}
                    />
                  ) : (
                    <span>{activeHero.subValue}</span>
                  )
                )}
              </span>
            </div>
            <div className={styles.heroStatusPill}>
              <span className={styles.dotIndicator} style={{ background: activeHero.color === '#14151c' ? '#16a34a' : activeHero.color }} />
              {activeHero.statusText}
            </div>
          </div>
        </Card>

        {/* Right: 6 Interactive Secondary Cards (Click to Swap into Hero) */}
        <div className={styles.secondaryMetricsGrid}>
          {secondaryCards.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.id}
                className={styles.secCard}
                onClick={() => setActiveHeroKey(item.id)}
                title={`Nhấn để chuyển "${item.title}" thành thẻ tiêu điểm chi tiết`}
              >
                <div className={styles.secCardHeader}>
                  <span className={styles.secLabel}>{item.title}</span>
                  <div
                    className={styles.secIconWrap}
                    style={{
                      color: isDark && item.id === 'REVENUE' ? '#ffffff' : item.color,
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : (item.accentBg || '#f4f4f5'),
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.06)'
                    }}
                  >
                    <Icon
                      size={15}
                      strokeWidth={2.2}
                      style={{
                        color: isDark && item.id === 'REVENUE' ? '#ffffff' : item.color,
                        stroke: isDark && item.id === 'REVENUE' ? '#ffffff' : item.color
                      }}
                    />
                  </div>
                </div>
                <div className={styles.valueRow}>
                  <InteractiveKpiValue
                    value={item.value}
                    isCurrency={item.isCurrency}
                    loading={summaryLoading}
                    className={styles.secVal}
                    popoverTitle={`${item.title} chính xác`}
                    disablePinClick={true}
                  />
                  <Sparkline
                    data={item.trend}
                    color={item.color}
                    width={56}
                    height={20}
                  />
                </div>
                <div className={styles.secSub}>
                  <span className={styles.safeTag}>{item.tag}</span>
                  <span className={styles.swapHintBadge}>{isEn ? '⇄ Focus' : '⇄ Tiêu điểm'}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className={styles.filterCard}>
        <div className={styles.filterRow}>
          {/* Keyword Search */}
          <div className={styles.searchBox}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder={isEn ? "Search by TX ID, Loan ID, Wallet..." : "Tìm theo Mã GD, Mã khoản vay, Mã ví..."}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          {/* Type Select */}
          <div className={styles.selectGroup}>
            <select
              value={transactionType}
              onChange={(e) => { setTransactionType(e.target.value); setPage(0); }}
              className={styles.selectInput}
            >
              <option value="ALL">{isEn ? 'All Transaction Types' : 'Tất cả loại GD'}</option>
              <option value="LOAN_DISBURSEMENT">{isEn ? 'Loan Disbursement' : 'Giải ngân khoản vay'}</option>
              <option value="LOAN_REPAYMENT">{isEn ? 'Loan Repayment' : 'Thanh toán nợ vay'}</option>
              <option value="TOP_UP">{isEn ? 'Wallet Top-up' : 'Nạp tiền vào ví'}</option>
              <option value="WITHDRAW">{isEn ? 'Bank Withdrawal' : 'Rút tiền về ngân hàng'}</option>
              <option value="TRANSFER">{isEn ? 'Peer-to-Peer Transfer' : 'Chuyển tiền ví - ví'}</option>
              <option value="SALARY_PAYMENT">{isEn ? 'Payroll Salary Payment' : 'Chi trả lương nhân viên'}</option>
            </select>
          </div>

          {/* Status Select */}
          <div className={styles.selectGroup}>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(0); }}
              className={styles.selectInput}
            >
              <option value="ALL">{isEn ? 'All Statuses' : 'Tất cả trạng thái'}</option>
              <option value="SUCCESS">{isEn ? 'Successful' : 'Thành công'}</option>
              <option value="PENDING">{isEn ? 'Processing' : 'Đang xử lý'}</option>
              <option value="FAILED">{isEn ? 'Failed' : 'Thất bại'}</option>
            </select>
          </div>

          {/* Date Picker Range */}
          <div className={styles.dateRangeGroup}>
            <div className={styles.dateInputWrap}>
              <Calendar size={15} className={styles.dateIcon} />
              <input
                type="date"
                value={fromDate}
                onChange={(e) => { setFromDate(e.target.value); setPage(0); }}
                className={styles.dateInput}
                title={isEn ? "From date" : "Từ ngày"}
              />
            </div>
            <span className={styles.dateSeparator}>-</span>
            <div className={styles.dateInputWrap}>
              <Calendar size={15} className={styles.dateIcon} />
              <input
                type="date"
                value={toDate}
                onChange={(e) => { setToDate(e.target.value); setPage(0); }}
                className={styles.dateInput}
                title={isEn ? "To date" : "Đến ngày"}
              />
            </div>
          </div>

          {/* Reset Filters */}
          <Button variant="ghost" onClick={handleResetFilters} className={styles.resetBtn}>
            {isEn ? 'Reset' : 'Đặt lại'}
          </Button>
        </div>
      </Card>

      {/* Transactions Table Card */}
      <Card className={styles.tableCard}>
        <div className={styles.tableResponsive}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'TX ID & Time' : 'Mã GD & Thời gian'}</th>
                <th>{isEn ? 'Transaction Type' : 'Loại giao dịch'}</th>
                <th>{isEn ? 'Amount' : 'Số tiền'}</th>
                <th>{isEn ? 'Balance Fluctuation' : 'Biến động số dư'}</th>
                <th>{isEn ? 'Reference / Linked Account' : 'Tham chiếu / Ví liên kết'}</th>
                <th className={styles.textRight}>{isEn ? 'Status' : 'Trạng thái'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className={styles.emptyCell}>
                    <div className={styles.loadingSpinner}>{isEn ? 'Loading ledger journal entries...' : 'Đang tải sổ cái giao dịch...'}</div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.emptyCell}>
                    <div className={styles.emptyState}>
                      <Receipt size={40} className={styles.emptyIcon} />
                      <div className={styles.emptyText}>{isEn ? 'No matching transactions found' : 'Không tìm thấy giao dịch nào phù hợp'}</div>
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => {
                  const isPositive = ['TOP_UP', 'LOAN_REPAYMENT'].includes(tx.transactionType);
                  const isNegative = ['LOAN_DISBURSEMENT', 'WITHDRAW'].includes(tx.transactionType);

                  return (
                    <tr
                      key={tx.id}
                      className={styles.clickableRow}
                      onClick={() => handleOpenReceipt(tx)}
                      title={isEn ? "Click to inspect double-entry receipt audit" : "Nhấp để xem chi tiết biên lai đối soát 2 đầu"}
                    >
                      <td>
                        <div className={styles.txIdCol}>
                          <span className={styles.txIdText} title={tx.id}>
                            {tx.id.length > 12 ? `${tx.id.substring(0, 8)}...` : tx.id}
                          </span>
                          <span className={styles.txTimeText}>
                            {formatDateTime(tx.createdAt)}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className={`${styles.typeBadge} ${getTypeBadgeClass(tx.transactionType)}`}>
                          {getTypeLabel(tx.transactionType)}
                        </span>
                      </td>

                      <td>
                        <div className={styles.amountCol}>
                          <span className={`${styles.amountText} ${isPositive ? styles.textPositive : isNegative ? styles.textNegative : ''}`}>
                            {isPositive ? '+' : isNegative ? '-' : ''} {formatCurrency(tx.amount)}
                          </span>
                          {tx.feeAmount > 0 && (
                            <span className={styles.feeText}>
                              {isEn ? 'Fee: ' : 'Phí: '}{formatCurrency(tx.feeAmount)}
                            </span>
                          )}
                        </div>
                      </td>

                      <td>
                        {tx.preBalance !== null && tx.preBalance !== undefined ? (
                          <div className={styles.balanceCol}>
                            <span className={styles.balancePre}>{formatCurrency(tx.preBalance)}</span>
                            <span className={styles.balanceArrow}>➔</span>
                            <span className={styles.balancePost}>{formatCurrency(tx.postBalance)}</span>
                          </div>
                        ) : (
                          <span className={styles.textMuted}>--</span>
                        )}
                      </td>

                      <td>
                        <div className={styles.refCol}>
                          {tx.transactionType === 'TRANSFER' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-main, #14151c)' }}>
                                {tx.sourceName || (tx.customerWalletId ? `${isEn ? 'Wallet' : 'Ví'}: ${tx.customerWalletId.substring(0, 8)}...` : (isEn ? 'Sender Wallet' : 'Ví gửi'))}
                              </span>
                              <span style={{ fontSize: 12, color: 'var(--text-muted, #666666)' }}>
                                ➔ {tx.destinationName || (tx.referenceId ? `${isEn ? 'Wallet' : 'Ví'}: ${tx.referenceId.substring(0, 8)}...` : (isEn ? 'Receiver Wallet' : 'Ví nhận'))}
                              </span>
                            </div>
                          ) : tx.transactionType === 'LOAN_DISBURSEMENT' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <span className={styles.refLoanBadge}>{isEn ? 'Loan' : 'Vay'} #{tx.referenceId}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-main, #14151c)', fontWeight: 500 }}>
                                {tx.customerName ? `${isEn ? 'Cust' : 'Khách'}: ${tx.customerName}` : (tx.customerWalletId ? `${isEn ? 'Wallet' : 'Ví'}: ${tx.customerWalletId.substring(0, 8)}...` : (isEn ? 'Fund ➔ Wallet' : 'Quỹ ➔ Ví'))}
                              </span>
                            </div>
                          ) : tx.transactionType === 'LOAN_REPAYMENT' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <span className={styles.refLoanBadge}>{isEn ? 'Loan' : 'Vay'} #{tx.referenceId}</span>
                              <span style={{ fontSize: 12, color: 'var(--text-main, #14151c)', fontWeight: 500 }}>
                                {tx.customerName ? `${isEn ? 'Cust' : 'Khách'}: ${tx.customerName}` : (tx.customerWalletId ? `${isEn ? 'Wallet' : 'Ví'}: ${tx.customerWalletId.substring(0, 8)}...` : (isEn ? 'Wallet ➔ Fund' : 'Ví ➔ Quỹ'))}
                              </span>
                            </div>
                          ) : (tx.transactionType === 'TOP_UP' || tx.transactionType === 'WITHDRAW') ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <span style={{ fontSize: 13, color: 'var(--text-main, #14151c)', fontWeight: 600 }}>
                                {tx.customerName || (tx.customerWalletId ? `${isEn ? 'Wallet' : 'Ví'}: ${tx.customerWalletId.substring(0, 8)}...` : '--')}
                              </span>
                              <span style={{ fontSize: 12, color: '#10b981', fontWeight: 500 }}>
                                {tx.bankName ? `${tx.bankName}` : (isEn ? 'Linked Bank' : 'Ngân hàng LK')}
                                {tx.bankAccountNumber ? ` (${tx.bankAccountNumber})` : ''}
                              </span>
                            </div>
                          ) : (
                            <>
                              {tx.referenceId && (
                                <span className={styles.refLoanBadge}>
                                  Ref #{tx.referenceId}
                                </span>
                              )}
                              {tx.customerWalletId && (
                                <span className={styles.refWalletText} title={tx.customerWalletId}>
                                  {tx.customerName ? tx.customerName : `${isEn ? 'Wallet' : 'Ví'}: ${tx.customerWalletId.substring(0, 8)}...`}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </td>

                      <td className={styles.textRight}>
                        <span className={`${styles.statusBadge} ${getStatusBadgeClass(tx.status)}`}>
                          {getStatusLabel(tx.status)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {!loading && totalPages > 0 && (
          <div className={styles.paginationBar}>
            <div className={styles.paginationInfo}>
              {isEn ? (
                <>Showing <strong>{page * size + 1}</strong> - <strong>{Math.min((page + 1) * size, totalElements)}</strong> of <strong>{totalElements.toLocaleString()}</strong> transactions</>
              ) : (
                <>Hiển thị <strong>{page * size + 1}</strong> - <strong>{Math.min((page + 1) * size, totalElements)}</strong> của <strong>{totalElements.toLocaleString()}</strong> giao dịch</>
              )}
            </div>

            <div className={styles.paginationControls}>
              <div className={styles.pageSizeSelect}>
                <span>{isEn ? 'Show:' : 'Hiển thị:'}</span>
                <select
                  value={size}
                  onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <div className={styles.pageNavBtns}>
                <button
                  className={styles.pageNavBtn}
                  disabled={page === 0}
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  aria-label={isEn ? "Previous page" : "Trang trước"}
                >
                  <ChevronLeft size={18} />
                </button>

                <span className={styles.pageNumberIndicator}>
                  {isEn ? `Page ${page + 1} / ${totalPages}` : `Trang ${page + 1} / ${totalPages}`}
                </span>

                <button
                  className={styles.pageNavBtn}
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                  aria-label={isEn ? "Next page" : "Trang kế"}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Transaction Receipt Modal */}
      {selectedTx && (
        <TransactionReceiptModal
          transaction={selectedTx}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </div>
  );
};
