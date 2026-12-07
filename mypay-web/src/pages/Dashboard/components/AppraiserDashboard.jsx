import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from '../../../components/Card/Card';
import { 
  CheckCircle2, 
  Clock, 
  FileText, 
  UserCheck, 
  RefreshCw, 
  ArrowRight, 
  Award
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell 
} from 'recharts';
import { Sparkline } from './Sparkline';
import { InteractiveKpiValue } from '../../../components/InteractiveKpiValue/InteractiveKpiValue';
import styles from '../Dashboard.module.scss';
import api from '../../../config/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoint';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

export const AppraiserDashboard = () => {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const { isEn } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('DAY'); // DAY, WEEK, MONTH, YEAR

  // Unified 4 KPI cards data (Value + Note + Trend)
  const [kpis, setKpis] = useState({
    productivity: { value: 0, note: '', trend: 'NEUTRAL' },
    pendingLoans: { value: 0, note: '', trend: 'NEUTRAL' },
    pendingKyc: { value: 0, note: '', trend: 'NEUTRAL' },
    totalAppraised: { value: 0, note: '', trend: 'UP' }
  });

  // Priority queue for table
  const [priorityLoans, setPriorityLoans] = useState([]);

  // Dynamic credit score distribution (100% computed from Database)
  const defaultCreditScores = [
    { tier: isEn ? '300-549 (Weak)' : '300-549 (Yếu)', count: 0, color: '#ef4444', desc: isEn ? 'High risk, consider rejection' : 'Rủi ro cao, cân nhắc từ chối' },
    { tier: isEn ? '550-649 (Fair)' : '550-649 (TB)', count: 0, color: '#f59e0b', desc: isEn ? 'Moderate risk, reduced limit' : 'Rủi ro vừa, giảm hạn mức' },
    { tier: isEn ? '650-749 (Good)' : '650-749 (Tốt)', count: 0, color: isDark ? '#9ba1b0' : '#475569', desc: isEn ? 'Standard, approve good limit' : 'Đạt chuẩn, duyệt hạn mức tốt' },
    { tier: isEn ? '750-850 (Prime)' : '750-850 (Cao)', count: 0, color: isDark ? '#d3fb52' : '#0f172a', desc: isEn ? 'High reputation, preferential rate' : 'Uy tín cao, ưu đãi lãi suất' }
  ];
  const creditScoreDistribution = useMemo(() => {
    const raw = (kpis.creditScoreDistribution && kpis.creditScoreDistribution.length > 0)
      ? kpis.creditScoreDistribution
      : defaultCreditScores;
    return raw.map((item, idx) => ({
      ...item,
      tier: idx === 0 ? (isEn ? '300-549 (Weak)' : '300-549 (Yếu)')
          : idx === 1 ? (isEn ? '550-649 (Fair)' : '550-649 (TB)')
          : idx === 2 ? (isEn ? '650-749 (Good)' : '650-749 (Tốt)')
          : (isEn ? '750-850 (Prime)' : '750-850 (Cao)'),
      desc: idx === 0 ? (isEn ? 'High risk, consider rejection' : 'Rủi ro cao, cân nhắc từ chối')
          : idx === 1 ? (isEn ? 'Moderate risk, reduced limit' : 'Rủi ro vừa, giảm hạn mức')
          : idx === 2 ? (isEn ? 'Standard, approve good limit' : 'Đạt chuẩn, duyệt hạn mức tốt')
          : (isEn ? 'High reputation, preferential rate' : 'Uy tín cao, ưu đãi lãi suất'),
      color: idx === 0 ? '#ef4444' : idx === 1 ? '#f59e0b' : idx === 2 ? (isDark ? '#9ba1b0' : '#475569') : (isDark ? '#d3fb52' : '#0f172a')
    }));
  }, [kpis.creditScoreDistribution, isDark, isEn]);

  const fetchAppraiserData = useCallback(async () => {
    const currentToken = token || localStorage.getItem('mypay_token');
    if (!currentToken) return;

    try {
      setLoading(true);

      const empId = user?.accountId || user?.id || user?.username || '';
      try {
        const kpiRes = await api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_KPI_APPRAISER(empId, period));
        if (kpiRes.data?.data) {
          setKpis(kpiRes.data.data);
        }
      } catch (err) {
        console.warn('Lỗi lấy KPI Appraiser:', err);
      }

      try {
        const loansRes = await api.get(API_ENDPOINTS.ADMIN_LOANS.GET_APPLICATIONS, {
          params: { status: 'PENDING', page: 0, size: 5 }
        });
        if (loansRes.data?.data) {
          setPriorityLoans(loansRes.data.data.content || []);
        }
      } catch (err) {
        console.warn('Lỗi lấy hàng đợi hồ sơ vay:', err);
      }

    } catch (e) {
      console.error('Lỗi tải dữ liệu appraiser dashboard:', e);
    } finally {
      setLoading(false);
    }
  }, [user, token, period]);

  useEffect(() => {
    fetchAppraiserData();
  }, [fetchAppraiserData]);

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
    if (kpis.pendingLoans?.sparkline && kpis.pendingLoans.sparkline.length >= 2) {
      return kpis.pendingLoans.sparkline;
    }
    const val = Number(kpis.pendingLoans?.value || 0);
    return [val, val];
  }, [kpis.pendingLoans]);

  const prodSpark = useMemo(() => {
    if (kpis.productivity?.sparkline && kpis.productivity.sparkline.length >= 2) {
      return kpis.productivity.sparkline;
    }
    const val = Number(kpis.productivity?.value || 0);
    return [val, val];
  }, [kpis.productivity]);

  const kycSpark = useMemo(() => {
    if (kpis.pendingKyc?.sparkline && kpis.pendingKyc.sparkline.length >= 2) {
      return kpis.pendingKyc.sparkline;
    }
    const val = Number(kpis.pendingKyc?.value || 0);
    return [val, val];
  }, [kpis.pendingKyc]);

  const totalSpark = useMemo(() => {
    if (kpis.totalAppraised?.sparkline && kpis.totalAppraised.sparkline.length >= 2) {
      return kpis.totalAppraised.sparkline;
    }
    const val = Number(kpis.totalAppraised?.value || 0);
    return [val, val];
  }, [kpis.totalAppraised]);

  return (
    <div className={styles.container}>
      {/* Top Action Row: Role Badge + Bộ Chọn Kỳ + Nút Làm Mới */}
      <div className={styles.topActionRow}>
        <div className={styles.roleInfo}>
          <span className={`${styles.roleBadge} ${styles.roleAppraiser}`}>
            <UserCheck size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: -1 }} />
            {isEn ? 'Credit Appraisal Officer' : 'Chuyên viên Thẩm định'}
          </span>
          <span className={styles.roleDesc}>
            {isEn ? 'Individual productivity, eKYC identity and credit appraisal queue' : 'Năng suất cá nhân, định danh eKYC và hàng đợi thẩm định tín dụng'}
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
            onClick={fetchAppraiserData}
            disabled={loading}
            title={isEn ? "Refresh appraisal data" : "Tải lại dữ liệu thẩm định"}
          >
            <RefreshCw size={14} className={loading ? styles.spinning : ''} />
            <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
          </button>
        </div>
      </div>

      {/* 4 Thẻ KPI: Phân cấp thị giác với Hồ Sơ Vay Chờ Thẩm Định là HERO CARD */}
      <div className={styles.statsGrid}>
        {/* HERO METRIC: Hồ Sơ Vay Chờ Thẩm Định */}
        <Card className={`${styles.statCard} ${styles.heroCard}`}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <FileText size={15} className={styles.icon} />
              <h3>{isEn ? 'Awaiting Credit Appraisal' : 'Chờ Thẩm Định Tín Dụng'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Priority Queue' : 'Hàng đợi ưu tiên'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.pendingLoans?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " apps" : " hồ sơ"}
                  className={styles.value}
                  popoverTitle={isEn ? "New loan applications waiting for appraisal" : "Hồ sơ vay mới nộp chờ thẩm định"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={pendingSpark} color="#0f172a" width={68} height={26} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.pendingLoans?.note || (isEn ? 'New loan submissions requiring credit review & appraisal report' : 'Hồ sơ vay mới nộp cần kiểm tra tín dụng & lập báo cáo')}
            </p>
          </div>
        </Card>

        {/* Secondary: Năng Suất Kỳ */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <CheckCircle2 size={15} className={styles.icon} />
              <h3>{isEn ? 'Processing Velocity' : 'Năng Suất Xử Lý'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{getPeriodLabel()}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.productivity?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " tasks" : " task"}
                  className={styles.value}
                  popoverTitle={isEn ? "Appraisal tasks completed in period" : "Số lượng task hoàn thành trong kỳ"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={prodSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.productivity?.note || (isEn ? 'Number of underwritten applications finalized' : 'Số lượng hồ sơ đã hoàn thành thẩm định')}
            </p>
          </div>
        </Card>

        {/* Secondary: Hồ Sơ eKYC Chờ Duyệt */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Clock size={15} className={styles.icon} />
              <h3>{isEn ? 'eKYC Verification Pending' : 'eKYC Chờ Xác Thực'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Action required' : 'Chờ xử lý'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.pendingKyc?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " reqs" : " yêu cầu"}
                  className={styles.value}
                  popoverTitle={isEn ? "Biometric eKYC requests pending verification" : "Yêu cầu eKYC sinh trắc học đang chờ"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={kycSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.pendingKyc?.note || (isEn ? 'National ID & biometric facial match review' : 'Yêu cầu đối soát CCCD & khuôn mặt sinh trắc học')}
            </p>
          </div>
        </Card>

        {/* Secondary: Tổng Task Đã Thẩm Định */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Award size={15} className={styles.icon} />
              <h3>{isEn ? 'Total Appraised' : 'Tổng Lượt Thẩm Định'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Cumulative' : 'Lũy kế'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={kpis.totalAppraised?.value ?? 0}
                  isCurrency={false}
                  suffix={isEn ? " times" : " lượt"}
                  className={styles.value}
                  popoverTitle={isEn ? "Total lifetime appraisal completions" : "Tổng lượt thẩm định lũy kế hoàn thành"}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={totalSpark} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {kpis.totalAppraised?.note || (isEn ? 'Total appraisal operations executed' : 'Tổng số lượt thẩm định đã hoàn thành')}
            </p>
          </div>
        </Card>
      </div>

      {/* Phân Hệ Nghiệp Vụ: Biểu Đồ Thang Điểm Tín Dụng & Hướng Dẫn Thẩm Định */}
      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? 'Credit Score Distribution' : 'Phân Bổ Thang Điểm Tín Dụng'}</h3>
            <span className={styles.chartMeta}>{isEn ? 'Risk evaluation reference benchmark' : 'Khung tham chiếu thẩm định rủi ro'}</span>
          </div>
          <div className={styles.chartContainer}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={creditScoreDistribution} margin={{ top: 12, right: 16, left: -14, bottom: 5 }}>
                <XAxis dataKey="tier" tick={{ fontSize: 11, fill: isDark ? '#9ba1b0' : '#64748b' }} axisLine={{ stroke: isDark ? '#282a39' : '#e2e8f0' }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: isDark ? '#9ba1b0' : '#64748b', fontVariantNumeric: 'tabular-nums' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(val, name, item) => [`${val} ${isEn ? 'apps' : 'hồ sơ'}`, item.payload.desc]}
                  contentStyle={{
                    background: isDark ? '#15161e' : '#ffffff',
                    color: isDark ? '#f4f5f8' : '#0f172a',
                    borderRadius: 8,
                    border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
                    fontSize: 12,
                    boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.6)' : '0 4px 12px rgba(0,0,0,0.08)'
                  }}
                />
                <Bar dataKey="count" radius={[3, 3, 0, 0]} barSize={32}>
                  {creditScoreDistribution.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? 'Tiering Decision Guidelines' : 'Khung Hướng Dẫn Phân Nhóm'}</h3>
            <span className={styles.chartMeta}>{isEn ? 'Underwriting benchmark rules' : 'Quy chuẩn xét duyệt'}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '4px 0' }}>
            {creditScoreDistribution.map((item, idx) => (
              <div 
                key={idx} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '9px 12px', 
                  background: isDark ? '#15161e' : '#f8fafc', 
                  borderRadius: 6,
                  border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
                  borderLeft: `3px solid ${item.color}`
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: isDark ? '#f4f5f8' : '#0f172a' }}>{item.tier}</div>
                  <div style={{ fontSize: 11.5, color: isDark ? '#9ba1b0' : '#64748b' }}>{item.desc}</div>
                </div>
                <span style={{ 
                  fontWeight: 600, 
                  fontSize: 12.5, 
                  color: isDark ? '#f4f5f8' : '#0f172a',
                  fontVariantNumeric: 'tabular-nums'
                }}>
                  {item.count} {isEn ? 'apps' : 'hồ sơ'}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Hàng Đợi Thẩm Định Ưu Tiên */}
      <div className={styles.queueTableCard}>
        <div className={styles.cardHeader}>
          <h3>{isEn ? 'Urgent Loan Applications Queue' : 'Hồ Sơ Chờ Thẩm Định Gấp'}</h3>
          <span className={styles.queueCountBadge}>
            {isEn ? `${priorityLoans.length} applications in queue` : `${priorityLoans.length} hồ sơ trong hàng đợi`}
          </span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'App ID' : 'Mã Hồ Sơ'}</th>
                <th>{isEn ? 'Loan Amount' : 'Số Tiền Vay'}</th>
                <th>{isEn ? 'Term' : 'Kỳ Hạn'}</th>
                <th>{isEn ? 'Purpose' : 'Mục Đích'}</th>
                <th>{isEn ? 'Submitted At' : 'Ngày Nộp'}</th>
                <th style={{ textAlign: 'right' }}>{isEn ? 'Action' : 'Thao Tác'}</th>
              </tr>
            </thead>
            <tbody>
              {priorityLoans.length === 0 ? (
                <tr>
                  <td colSpan={6} className={styles.emptyQueue}>
                    {isEn ? 'No applications currently awaiting appraisal.' : 'Hiện không có hồ sơ nào đang chờ thẩm định.'}
                  </td>
                </tr>
              ) : (
                priorityLoans.map((loan) => (
                  <tr key={loan.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>#{loan.id}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>{formatCurrency(loan.requestedAmount)}</td>
                    <td>{loan.requestedTermMonths} {isEn ? 'months' : 'tháng'}</td>
                    <td>{loan.purpose || (isEn ? 'Consumer Loan' : 'Vay tiêu dùng')}</td>
                    <td style={{ color: 'var(--text-muted, #64748b)', fontSize: 12.5 }}>
                      {loan.createdAt ? new Date(loan.createdAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN') : '--'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to="/appraise" className={styles.actionBtn}>
                        {isEn ? 'Appraise' : 'Thẩm định'} <ArrowRight size={13} />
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
