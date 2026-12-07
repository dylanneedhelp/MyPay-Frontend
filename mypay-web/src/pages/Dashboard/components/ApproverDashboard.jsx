import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from '../../../components/Card/Card';
import { 
  CheckSquare, 
  CheckCircle2, 
  Clock, 
  Percent, 
  RefreshCw, 
  ArrowRight, 
  ShieldCheck 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis 
} from 'recharts';
import { Sparkline } from './Sparkline';
import { InteractiveKpiValue } from '../../../components/InteractiveKpiValue/InteractiveKpiValue';
import styles from '../Dashboard.module.scss';
import api from '../../../config/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoint';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

export const ApproverDashboard = () => {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const { isEn } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('DAY'); // DAY, WEEK, MONTH, YEAR

  // Unified 4 KPI cards data (Value + Note + Trend)
  const [kpis, setKpis] = useState({
    todayDecisions: { value: 0, note: '', trend: 'NEUTRAL' },
    pendingApproval: { value: 0, note: '', trend: 'NEUTRAL' },
    approvalRate: { value: 85, note: '', trend: 'SAFE' },
    totalApproved: { value: 0, note: '', trend: 'UP' }
  });

  // Pending approval queue for table
  const [pendingLoans, setPendingLoans] = useState([]);

  // Dynamic decision breakdown chart data (100% computed from Database)
  const defaultDecisionStats = [
    { name: isEn ? 'Approved' : 'Đã Phê Duyệt', value: 0, color: isDark ? '#d3fb52' : '#0f172a' },
    { name: isEn ? 'Rejected' : 'Đã Từ Chối', value: 0, color: '#ef4444' }
  ];
  const decisionStats = useMemo(() => {
    const raw = (kpis.decisionStats && kpis.decisionStats.length > 0)
      ? kpis.decisionStats
      : defaultDecisionStats;
    return raw.map(d => ({
      ...d,
      name: (d.name?.includes('Phê Duyệt') || d.name?.includes('Approved'))
        ? (isEn ? 'Approved' : 'Đã Phê Duyệt')
        : (isEn ? 'Rejected' : 'Đã Từ Chối'),
      color: (d.name?.includes('Phê Duyệt') || d.name?.includes('Approved'))
        ? (isDark ? '#d3fb52' : '#0f172a')
        : '#ef4444'
    }));
  }, [kpis.decisionStats, isDark, isEn]);

  // Dynamic loan amount tiers (100% computed from Database)
  const defaultLoanAmountTiers = [
    { tier: '< 10M', count: 0, color: '#64748b' },
    { tier: '10M - 30M', count: 0, color: '#475569' },
    { tier: '30M - 50M', count: 0, color: '#334155' },
    { tier: '> 50M', count: 0, color: isDark ? '#d3fb52' : '#0f172a' }
  ];
  const loanAmountTiers = useMemo(() => {
    const raw = (kpis.loanAmountTiers && kpis.loanAmountTiers.length > 0)
      ? kpis.loanAmountTiers
      : defaultLoanAmountTiers;
    return raw.map((t, idx) => ({
      ...t,
      color: idx === raw.length - 1 ? (isDark ? '#d3fb52' : '#0f172a') : (isDark ? '#6b7280' : t.color)
    }));
  }, [kpis.loanAmountTiers, isDark]);

  const fetchApproverData = useCallback(async () => {
    const currentToken = token || localStorage.getItem('mypay_token');
    if (!currentToken) return;

    try {
      setLoading(true);

      const empId = user?.accountId || user?.id || user?.username || '';
      try {
        const kpiRes = await api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_KPI_APPROVER(empId, period));
        if (kpiRes.data?.data) {
          setKpis(kpiRes.data.data);
        }
      } catch (err) {
        console.warn('Lỗi lấy KPI Approver:', err);
      }

      try {
        const loansRes = await api.get(API_ENDPOINTS.ADMIN_LOANS.GET_APPLICATIONS, {
          params: { status: 'APPRAISING', page: 0, size: 5 }
        });
        if (loansRes.data?.data) {
          setPendingLoans(loansRes.data.data.content || []);
        }
      } catch (err) {
        console.warn('Lỗi lấy hàng đợi phê duyệt:', err);
      }

    } catch (e) {
      console.error('Lỗi tải dữ liệu approver dashboard:', e);
    } finally {
      setLoading(false);
    }
  }, [user, token, period]);

  useEffect(() => {
    fetchApproverData();
  }, [fetchApproverData]);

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

  const pendingSpark = useMemo(() => {
    if (kpis.pendingApproval?.sparkline && kpis.pendingApproval.sparkline.length >= 2) {
      return kpis.pendingApproval.sparkline;
    }
    const val = Number(kpis.pendingApproval?.value || 0);
    return [val, val];
  }, [kpis.pendingApproval]);

  const decisionsSpark = useMemo(() => {
    if (kpis.todayDecisions?.sparkline && kpis.todayDecisions.sparkline.length >= 2) {
      return kpis.todayDecisions.sparkline;
    }
    const val = Number(kpis.todayDecisions?.value || 0);
    return [val, val];
  }, [kpis.todayDecisions]);

  const rateSpark = useMemo(() => {
    if (kpis.approvalRate?.sparkline && kpis.approvalRate.sparkline.length >= 2) {
      return kpis.approvalRate.sparkline;
    }
    const val = Number(kpis.approvalRate?.value || 0);
    return [val, val];
  }, [kpis.approvalRate]);

  const totalApprovedSpark = useMemo(() => {
    if (kpis.totalApproved?.sparkline && kpis.totalApproved.sparkline.length >= 2) {
      return kpis.totalApproved.sparkline;
    }
    const val = Number(kpis.totalApproved?.value || 0);
    return [val, val];
  }, [kpis.totalApproved]);

  const totalDecisions = decisionStats.reduce((acc, curr) => acc + (curr.value || 0), 0) || 1;

  return (
    <div className={styles.container}>
      {/* Top Action Row: Role Badge + Bộ Chọn Kỳ + Nút Làm Mới */}
      <div className={styles.topActionRow}>
        <div className={styles.roleInfo}>
          <span className={`${styles.roleBadge} ${styles.roleApprover}`}>
            <CheckSquare size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: -1 }} />
            {isEn ? 'Approval Manager' : 'Trưởng phòng Phê duyệt'}
          </span>
          <span className={styles.roleDesc}>
            {isEn ? 'Approval rate, final underwriting velocity, and credit queues' : 'Tỷ lệ phê duyệt, năng suất thẩm định cuối và các hồ sơ tín dụng'}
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
            onClick={fetchApproverData}
            disabled={loading}
            title={isEn ? "Refresh approval data" : "Tải lại dữ liệu phê duyệt"}
          >
            <RefreshCw size={14} className={loading ? styles.spinning : ''} />
            <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
          </button>
        </div>
      </div>

      {/* 4 Thẻ KPI: Phân cấp thị giác với Hồ Sơ Chờ Ra Quyết Định là HERO CARD */}
      <div className={styles.statsGrid}>
        {/* HERO METRIC: Hồ Sơ Chờ Ra Quyết Định */}
        <Card className={`${styles.statCard} ${styles.heroCard}`}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Clock size={15} className={styles.icon} />
              <h3>{isEn ? 'Pending Decision' : 'Chờ Ra Quyết Định'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Urgent' : 'Khẩn cấp'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.pendingApproval?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " apps" : " hồ sơ"}
                  className={styles.value}
                  popoverTitle={isEn ? "Underwritten applications waiting for decision" : "Hồ sơ đã thẩm định chờ quyết định"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={pendingSpark} color="#0f172a" width={68} height={26} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.pendingApproval?.note || (isEn ? 'Underwriting complete, pending final approve/reject' : 'Đã thẩm định xong, đang chờ phê duyệt hoặc từ chối')}
            </p>
          </div>
        </Card>

        {/* Secondary: Quyết Định Kỳ */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <CheckCircle2 size={15} className={styles.icon} />
              <h3>{isEn ? 'Decisions Issued' : 'Quyết Định Ban Hành'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{getPeriodLabel()}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.todayDecisions?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " apps" : " hồ sơ"}
                  className={styles.value}
                  popoverTitle={isEn ? "Applications decided in this period" : "Số hồ sơ đã ban hành quyết định"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={decisionsSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.todayDecisions?.note || (isEn ? 'Applications decided within the period' : 'Hồ sơ đã được ra quyết định trong kỳ')}
            </p>
          </div>
        </Card>

        {/* Secondary: Tỷ Lệ Phê Duyệt */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Percent size={15} className={styles.icon} />
              <h3>{isEn ? 'Approval Rate' : 'Tỷ Lệ Chấp Thuận'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Performance' : 'Hiệu suất'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.approvalRate?.value ?? 85}
                  isCurrency={false}
                  suffix="%"
                  className={styles.value}
                  popoverTitle={isEn ? "Credit line approval conversion rate" : "Tỷ lệ hồ sơ được duyệt cấp hạn mức"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={rateSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.approvalRate?.note || (isEn ? 'Percentage of applications approved for limit' : 'Tỷ lệ hồ sơ được duyệt cấp hạn mức tín dụng')}
            </p>
          </div>
        </Card>

        {/* Secondary: Tổng Lượt Phê Duyệt */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <ShieldCheck size={15} className={styles.icon} />
              <h3>{isEn ? 'Total Approvals' : 'Tổng Lượt Phê Duyệt'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Cumulative' : 'Lũy kế'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.totalApproved?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " times" : " lượt"}
                  className={styles.value}
                  popoverTitle={isEn ? "Total approved decisions granted" : "Tổng số quyết định phê duyệt thành công"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={totalApprovedSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.totalApproved?.note || (isEn ? 'Total approved decisions finalized' : 'Tổng số quyết định phê duyệt đã hoàn thành')}
            </p>
          </div>
        </Card>
      </div>

      {/* Phân Hệ Nghiệp Vụ: Biểu Đồ Quyết Định & Phân Bổ Hạn Mức */}
      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? 'Decision Distribution' : 'Phân Bổ Quyết Định'}</h3>
            <span className={styles.chartMeta}>{isEn ? 'Approve vs Reject share' : 'Tỷ trọng duyệt vs từ chối'}</span>
          </div>
          <div className={styles.chartContainer} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={decisionStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={92}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {decisionStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke={isDark ? '#15161e' : '#ffffff'} strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name) => [`${value} ${isEn ? 'apps' : 'hồ sơ'} (${totalDecisions > 0 ? Math.round((value / totalDecisions) * 100) : 0}%)`, name]}
                  contentStyle={{
                    background: isDark ? '#15161e' : '#ffffff',
                    color: isDark ? '#f4f5f8' : '#0f172a',
                    borderRadius: 8,
                    border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
                    fontSize: 12,
                    boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.6)' : '0 4px 12px rgba(0,0,0,0.08)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 12 }}>
              {decisionStats.map((d, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 10, height: 10, borderRadius: 2, background: d.color }}></span>
                  <span style={{ fontSize: 12, color: isDark ? '#9ba1b0' : '#475569', fontVariantNumeric: 'tabular-nums' }}>
                    {d.name}: <b style={{ color: isDark ? '#f4f5f8' : '#14151c' }}>{d.value}</b>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? 'Distribution by Loan Tier' : 'Phân Bổ Theo Hạn Mức'}</h3>
            <span className={styles.chartMeta}>{isEn ? 'Credit package scale' : 'Quy mô gói tín dụng'}</span>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={loanAmountTiers} margin={{ top: 12, right: 16, left: -14, bottom: 5 }}>
                <XAxis dataKey="tier" tick={{ fontSize: 11, fill: isDark ? '#9ba1b0' : '#64748b' }} axisLine={{ stroke: isDark ? '#282a39' : '#e2e8f0' }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: isDark ? '#9ba1b0' : '#64748b', fontVariantNumeric: 'tabular-nums' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val) => [`${val} ${isEn ? 'loans' : 'khoản vay'}`, isEn ? 'Count' : 'Số lượng']}
                  contentStyle={{
                    background: isDark ? '#15161e' : '#ffffff',
                    color: isDark ? '#f4f5f8' : '#0f172a',
                    borderRadius: 8,
                    border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
                    fontSize: 12,
                    boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.6)' : '0 4px 12px rgba(0,0,0,0.08)'
                  }}
                />
                <Bar dataKey="count" radius={[3, 3, 0, 0]} barSize={28}>
                  {loanAmountTiers.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Hàng Đợi Phê Duyệt */}
      <div className={styles.queueTableCard}>
        <div className={styles.cardHeader}>
          <h3>{isEn ? 'Underwritten Applications Awaiting Decision' : 'Hồ Sơ Đã Thẩm Định Chờ Quyết Định'}</h3>
          <span className={styles.queueCountBadge}>
            {isEn ? `${pendingLoans.length} applications in queue` : `${pendingLoans.length} hồ sơ trong hàng đợi`}
          </span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'App ID' : 'Mã Hồ Sơ'}</th>
                <th>{isEn ? 'Requested Amount' : 'Số Tiền Yêu Cầu'}</th>
                <th>{isEn ? 'Term' : 'Kỳ Hạn'}</th>
                <th>{isEn ? 'Purpose' : 'Mục Đích'}</th>
                <th>{isEn ? 'Updated At' : 'Ngày Cập Nhật'}</th>
                <th style={{ textAlign: 'right' }}>{isEn ? 'Decision' : 'Quyết Định'}</th>
              </tr>
            </thead>
            <tbody>
              {pendingLoans.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.emptyQueue}>
                    {isEn ? 'No applications awaiting approval decision.' : 'Không có hồ sơ nào đang chờ duyệt.'}
                  </td>
                </tr>
              ) : (
                pendingLoans.map((loan) => (
                  <tr key={loan.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>#{loan.id}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>{formatCurrency(loan.requestedAmount)}</td>
                    <td>{loan.requestedTermMonths} {isEn ? 'months' : 'tháng'}</td>
                    <td>{loan.purpose || (isEn ? 'Consumer Loan' : 'Vay tiêu dùng')}</td>
                    <td style={{ color: 'var(--text-muted, #64748b)', fontSize: 12.5 }}>
                      {loan.updatedAt ? new Date(loan.updatedAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN') : '--'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to="/approve" className={styles.actionBtn}>
                        {isEn ? 'Review & Decide' : 'Xem & Duyệt'} <ArrowRight size={13} />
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
