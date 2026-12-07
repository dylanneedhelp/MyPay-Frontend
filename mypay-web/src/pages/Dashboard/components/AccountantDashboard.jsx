import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from '../../../components/Card/Card';
import { 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  RefreshCw, 
  ArrowRight, 
  Building,
  Layers
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';
import { Sparkline } from './Sparkline';
import { InteractiveKpiValue } from '../../../components/InteractiveKpiValue/InteractiveKpiValue';
import styles from '../Dashboard.module.scss';
import api from '../../../config/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoint';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

export const AccountantDashboard = () => {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const { isEn } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('DAY'); // DAY, WEEK, MONTH, YEAR

  // Unified 4 KPI cards data (Value + Note + Trend)
  const [kpis, setKpis] = useState({
    todayDisbursements: { value: 0, note: '', trend: 'NEUTRAL' },
    loanFundBalance: { value: 0, note: '', trend: 'NEUTRAL' },
    pendingDisbursement: { value: 0, note: '', trend: 'NEUTRAL' },
    totalDisbursed: { value: 0, note: '', trend: 'UP' },
    fundStatus: 'SAFE'
  });

  // Pending disbursement queue for table
  const [pendingLoans, setPendingLoans] = useState([]);

  // Dynamic cashflow weekly trend data (100% computed from Database)
  const defaultCashflow = [
    { day: isEn ? 'Mon' : 'T2', disburse: 0, repay: 0 },
    { day: isEn ? 'Tue' : 'T3', disburse: 0, repay: 0 },
    { day: isEn ? 'Wed' : 'T4', disburse: 0, repay: 0 },
    { day: isEn ? 'Thu' : 'T5', disburse: 0, repay: 0 },
    { day: isEn ? 'Fri' : 'T6', disburse: 0, repay: 0 },
    { day: isEn ? 'Sat' : 'T7', disburse: 0, repay: 0 },
    { day: isEn ? 'Sun' : 'CN', disburse: 0, repay: 0 }
  ];
  const cashflowTrendData = (kpis.cashflowTrend && kpis.cashflowTrend.length > 0)
    ? kpis.cashflowTrend
    : defaultCashflow;

  const fetchAccountantData = useCallback(async () => {
    const currentToken = token || localStorage.getItem('mypay_token');
    if (!currentToken) return;

    try {
      setLoading(true);

      const empId = user?.accountId || user?.id || user?.username || '';
      try {
        const kpiRes = await api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_KPI_ACCOUNTANT(empId, period));
        if (kpiRes.data?.data) {
          setKpis(kpiRes.data.data);
        }
      } catch (err) {
        console.warn('Lỗi lấy KPI Accountant:', err);
      }

      try {
        const loansRes = await api.get(API_ENDPOINTS.ADMIN_LOANS.GET_LOANS, {
          params: { status: 'SIGNED', page: 0, size: 5 }
        });
        if (loansRes.data?.data) {
          setPendingLoans(loansRes.data.data.content || []);
        }
      } catch (err) {
        console.warn('Lỗi lấy hàng đợi giải ngân:', err);
      }

    } catch (e) {
      console.error('Lỗi tải dữ liệu accountant dashboard:', e);
    } finally {
      setLoading(false);
    }
  }, [user, token, period]);

  useEffect(() => {
    fetchAccountantData();
  }, [fetchAccountantData]);

  const formatCurrency = (val) => {
    if (!val) return '0 ₫';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const getPeriodLabel = () => {
    switch (period) {
      case 'WEEK': return isEn ? 'This Week' : 'Tuần này';
      case 'MONTH': return isEn ? 'This Month' : 'Tháng này';
      case 'YEAR': return isEn ? 'This Year' : 'Năm nay';
      default: return isEn ? 'Today' : 'Hôm nay';
    }
  };

  const isFundSafe = kpis.fundStatus === 'SAFE';

  const pendingSpark = useMemo(() => {
    if (kpis.pendingDisbursement?.sparkline && kpis.pendingDisbursement.sparkline.length >= 2) {
      return kpis.pendingDisbursement.sparkline;
    }
    const val = Number(kpis.pendingDisbursement?.value || 0);
    return [val, val];
  }, [kpis.pendingDisbursement]);

  const disburseSpark = useMemo(() => {
    if (kpis.todayDisbursements?.sparkline && kpis.todayDisbursements.sparkline.length >= 2) {
      return kpis.todayDisbursements.sparkline;
    }
    const val = Number(kpis.todayDisbursements?.value || 0);
    return [val, val];
  }, [kpis.todayDisbursements]);

  const totalDisbursedSpark = useMemo(() => {
    if (kpis.totalDisbursed?.sparkline && kpis.totalDisbursed.sparkline.length >= 2) {
      return kpis.totalDisbursed.sparkline;
    }
    const val = Number(kpis.totalDisbursed?.value || 0);
    return [val, val];
  }, [kpis.totalDisbursed]);

  return (
    <div className={styles.container}>
      {/* Top Action Row: Role Badge + Bộ Chọn Kỳ + Nút Làm Mới */}
      <div className={styles.topActionRow}>
        <div className={styles.roleInfo}>
          <span className={`${styles.roleBadge} ${styles.roleAccountant}`}>
            <DollarSign size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: -1 }} />
            {isEn ? 'Disbursement Accountant' : 'Kế toán Giải ngân & Dòng tiền'}
          </span>
          <span className={styles.roleDesc}>
            {isEn ? 'Loan fund balance, liquidity and contract disbursement queue' : 'Số dư quỹ cho vay, thanh khoản và hàng đợi giải ngân hợp đồng'}
          </span>
        </div>
        <div className={styles.topBarActions}>
          <div className={styles.periodToggle}>
            <button
              type="button"
              className={`${styles.periodBtn} ${period === 'DAY' ? styles.active : ''}`}
              onClick={() => setPeriod('DAY')}
            >
              {isEn ? 'Today' : 'Hôm nay'}
            </button>
            <button
              type="button"
              className={`${styles.periodBtn} ${period === 'WEEK' ? styles.active : ''}`}
              onClick={() => setPeriod('WEEK')}
            >
              {isEn ? 'This Week' : 'Tuần này'}
            </button>
            <button
              type="button"
              className={`${styles.periodBtn} ${period === 'MONTH' ? styles.active : ''}`}
              onClick={() => setPeriod('MONTH')}
            >
              {isEn ? 'This Month' : 'Tháng này'}
            </button>
            <button
              type="button"
              className={`${styles.periodBtn} ${period === 'YEAR' ? styles.active : ''}`}
              onClick={() => setPeriod('YEAR')}
            >
              {isEn ? 'This Year' : 'Năm nay'}
            </button>
          </div>
          <button
            type="button"
            className={styles.refreshBtn}
            onClick={fetchAccountantData}
            disabled={loading}
            title={isEn ? "Refresh accounting data" : "Tải lại dữ liệu kế toán"}
          >
            <RefreshCw size={14} className={loading ? styles.spinning : ''} />
            <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
          </button>
        </div>
      </div>

      {/* Widget Giám Sát Quỹ Giải Ngân Hệ Thống (LOAN_FUND) - Clean Executive Style */}
      <div className={styles.fundAlertCard}>
        <div className={styles.fundHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building size={18} style={{ color: '#d3fb52' }} />
            <h3>{isEn ? 'Available Loan Disbursement Fund (LOAN_FUND)' : 'Số Dư Quỹ Cho Vay Khả Dụng (LOAN_FUND)'}</h3>
          </div>
          <span className={`${styles.statusTag} ${isFundSafe ? styles.tagSafe : styles.tagWarning}`}>
            {isFundSafe ? (isEn ? 'Healthy Liquidity' : 'Thanh khoản an toàn') : (isEn ? 'Liquidity Alert' : 'Cảnh báo thanh khoản')}
          </span>
        </div>
        <div className={styles.fundValue}>
          <InteractiveKpiValue
            value={kpis.loanFundBalance?.value ?? 0}
            isCurrency={true}
            color="#ffffff"
            popoverTitle={isEn ? "LOAN_FUND Capital Pool Balance" : "Số dư Quỹ Cho Vay LOAN_FUND"}
          />
        </div>
        <div className={styles.fundSub}>
          {kpis.loanFundBalance?.note || (isEn ? 'Working capital ready for instant loan disbursement to customer wallets' : 'Vốn lưu động sẵn sàng giải ngân trực tiếp vào ví khách hàng')}
        </div>
      </div>

      {/* 4 Thẻ KPI: Phân cấp thị giác với Hợp Đồng Đã Ký Chờ Giải Ngân là HERO CARD */}
      <div className={styles.statsGrid}>
        {/* HERO METRIC: Hợp Đồng Đã Ký Chờ Giải Ngân */}
        <Card className={`${styles.statCard} ${styles.heroCard}`}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Clock size={15} className={styles.icon} />
              <h3>{isEn ? 'Pending Disbursement' : 'Chờ Giải Ngân Ngay'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Urgent Queue' : 'Hàng đợi khẩn'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.pendingDisbursement?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " loans" : " khoản vay"}
                  className={styles.value}
                  popoverTitle={isEn ? "Signed contracts awaiting fund transfer" : "Hợp đồng đã ký chờ chuyển tiền"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={pendingSpark} color="#0f172a" width={68} height={26} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.pendingDisbursement?.note || (isEn ? 'Signed contracts ready to trigger capital disbursement' : 'Hợp đồng đã ký xong, sẵn sàng kích hoạt chuyển tiền')}
            </p>
          </div>
        </Card>

        {/* Secondary: Lệnh Giải Ngân Kỳ */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <CheckCircle2 size={15} className={styles.icon} />
              <h3>{isEn ? 'Disbursements Executed' : 'Lệnh Đã Giải Ngân'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{getPeriodLabel()}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.todayDisbursements?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " orders" : " lệnh"}
                  className={styles.value}
                  popoverTitle={isEn ? "Disbursement orders completed in period" : "Số lệnh chuyển tiền hoàn tất trong kỳ"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={disburseSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.todayDisbursements?.note || (isEn ? 'Disbursement transfers finalized in period' : 'Số lệnh chuyển tiền hoàn tất trong kỳ')}
            </p>
          </div>
        </Card>

        {/* Secondary: Tổng Lệnh Đã Giải Ngân */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <ArrowUpRight size={15} className={styles.icon} />
              <h3>{isEn ? 'Total Disbursed' : 'Tổng Lệnh Giải Ngân'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Cumulative' : 'Lũy kế'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.totalDisbursed?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " orders" : " lệnh"}
                  className={styles.value}
                  popoverTitle={isEn ? "Total lifetime disbursement orders completed" : "Tổng số lệnh giải ngân đã hoàn thành"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={totalDisbursedSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.totalDisbursed?.note || (isEn ? 'Total lifetime disbursement transfers completed' : 'Tổng số lệnh giải ngân đã hoàn thành')}
            </p>
          </div>
        </Card>

        {/* Secondary: Trạng Thái Quỹ Hệ Thống */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Layers size={15} className={styles.icon} />
              <h3>{isEn ? 'Fund Status' : 'Trạng Thái Quỹ'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Current' : 'Hiện tại'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              <p className={styles.value} style={{ fontSize: 20 }}>
                {isFundSafe ? (isEn ? 'SECURED' : 'ĐẢM BẢO') : (isEn ? 'ATTENTION' : 'CHÚ Ý')}
              </p>
              <span style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: isFundSafe ? '#10b981' : '#f59e0b'
              }}></span>
            </div>
            <p className={styles.description}>
              {isFundSafe ? (isEn ? 'Fund liquidity is abundant, meeting operational needs' : 'Thanh khoản quỹ dồi dào, đáp ứng tốt nhu cầu') : (isEn ? 'Fund balance nearing minimum threshold' : 'Số dư quỹ tiệm cận ngưỡng tối thiểu')}
            </p>
          </div>
        </Card>
      </div>

      {/* Biểu Đồ Đối Soát Dòng Tiền Tuần (Giải Ngân vs Thu Hồi Nợ) */}
      <div className={styles.bottomChartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? 'Weekly Cashflow Balance (Disbursement vs Repayment)' : 'Cân Bằng Dòng Tiền Tuần (Giải Ngân vs Thu Hồi Nợ)'}</h3>
            <span className={styles.chartMeta}>{isEn ? 'Daily reconciliation trend' : 'Đối soát theo ngày trong tuần'}</span>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={cashflowTrendData} margin={{ top: 12, right: 16, left: 0, bottom: 5 }}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: isDark ? '#9ba1b0' : '#64748b' }} axisLine={{ stroke: isDark ? '#282a39' : '#e2e8f0' }} tickLine={false} />
                <YAxis 
                  tickFormatter={(val) => `${val / 1000000}M`}
                  tick={{ fontSize: 11, fill: isDark ? '#9ba1b0' : '#64748b', fontVariantNumeric: 'tabular-nums' }} 
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val, name) => [formatCurrency(val), name === 'disburse' ? (isEn ? 'Disbursement Outflow' : 'Vốn giải ngân ra') : (isEn ? 'Repayment Inflow' : 'Tiền thu nợ về')]}
                  contentStyle={{
                    background: isDark ? '#15161e' : '#ffffff',
                    color: isDark ? '#f4f5f8' : '#0f172a',
                    borderRadius: 8,
                    border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
                    fontSize: 12,
                    boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.6)' : '0 4px 12px rgba(0,0,0,0.08)'
                  }}
                />
                <Legend 
                  formatter={(value) => (
                    <span style={{ fontSize: 11.5, color: isDark ? '#9ba1b0' : '#475569' }}>
                      {value === 'disburse' ? (isEn ? 'Disbursement Outflow' : 'Vốn giải ngân đi') : (isEn ? 'Repayment Inflow' : 'Tiền thu hồi nợ về')}
                    </span>
                  )} 
                />
                <Bar dataKey="disburse" fill={isDark ? '#d3fb52' : '#0f172a'} radius={[3, 3, 0, 0]} barSize={20} />
                <Bar dataKey="repay" fill={isDark ? '#10b981' : '#64748b'} radius={[3, 3, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Hàng Đợi Giải Ngân Khẩn Cấp (SIGNED) */}
      <div className={styles.queueTableCard}>
        <div className={styles.cardHeader}>
          <h3>{isEn ? 'Signed Contracts Ready for Immediate Disbursement' : 'Hợp Đồng Đã Ký Cần Giải Ngân Khẩn Cấp'}</h3>
          <span className={styles.queueCountBadge}>
            {isEn ? `${pendingLoans.length} loans in queue` : `${pendingLoans.length} khoản vay trong hàng đợi`}
          </span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'Loan ID' : 'Mã Khoản Vay'}</th>
                <th>{isEn ? 'Customer ID' : 'Mã Khách Hàng'}</th>
                <th>{isEn ? 'Disbursement Amount' : 'Số Tiền Giải Ngân'}</th>
                <th>{isEn ? 'Interest Rate' : 'Lãi Suất'}</th>
                <th>{isEn ? 'Term' : 'Kỳ Hạn'}</th>
                <th style={{ textAlign: 'right' }}>{isEn ? 'Action' : 'Giải Ngân'}</th>
              </tr>
            </thead>
            <tbody>
              {pendingLoans.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.emptyQueue}>
                    {isEn ? 'No signed contracts currently awaiting disbursement.' : 'Không có hợp đồng nào đang chờ giải ngân.'}
                  </td>
                </tr>
              ) : (
                pendingLoans.map((loan) => (
                  <tr key={loan.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>#{loan.id}</td>
                    <td style={{ color: 'var(--text-muted, #64748b)' }}>{loan.accountId}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>{formatCurrency(loan.principalAmount)}</td>
                    <td>{loan.interestRate}% {isEn ? '/ yr' : '/ năm'}</td>
                    <td>{loan.termMonths} {isEn ? 'months' : 'tháng'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to="/disburse" className={styles.actionBtn}>
                        {isEn ? 'Disburse' : 'Giải ngân'} <ArrowRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
