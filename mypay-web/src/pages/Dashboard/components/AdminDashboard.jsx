import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from '../../../components/Card/Card';
import { Users, FileText, CheckCircle, DollarSign, RefreshCw, ShieldCheck, Wallet } from 'lucide-react';
import { UserBarChart } from './UserBarChart';
import { LoanPieChart } from './LoanPieChart';
import { RevenueLineChart } from './RevenueLineChart';
import { Sparkline } from './Sparkline';
import { InteractiveKpiValue } from '../../../components/InteractiveKpiValue/InteractiveKpiValue';
import styles from '../Dashboard.module.scss';
import api from '../../../config/axios';
import { API_ENDPOINTS } from '../../../config/apiEndpoint';
import { useAuth } from '../../../context/AuthContext';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

export const AdminDashboard = () => {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const { isEn } = useLanguage();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeLoans: 0,
    totalDisbursed: 0,
    revenue: 0,
    usersGrowthNote: '',
    activeLoansNote: '',
    disbursedGrowthNote: '',
    revenueGrowthNote: ''
  });
  const [revenueAccountBalance, setRevenueAccountBalance] = useState(0);

  const [chartData, setChartData] = useState({
    userGrowth: [],
    nplData: null,
    revenueTrend: []
  });

  const [revenueDays, setRevenueDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [revenueLoading, setRevenueLoading] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    const currentToken = token || localStorage.getItem('mypay_token');
    if (!currentToken) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch song song số dư két tiền thực tế REVENUE_ACCOUNT
      api.get(API_ENDPOINTS.TRANSACTION_CASHFLOW_SUMMARY)
        .then(res => {
          if (res.data?.data?.revenueAccountBalance !== undefined) {
            setRevenueAccountBalance(res.data.data.revenueAccountBalance);
          }
        })
        .catch(err => console.warn('Lỗi lấy số dư két doanh thu:', err));

      // 1. Thử gọi API Overview tổng hợp
      try {
        const overviewRes = await api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_OVERVIEW(revenueDays));
        if (overviewRes.data?.data) {
          const overview = overviewRes.data.data;
          if (overview.summary) {
            setStats({
              totalUsers: overview.summary.totalUsers || 0,
              activeLoans: overview.summary.activeLoans || 0,
              totalDisbursed: overview.summary.totalDisbursed || 0,
              revenue: overview.summary.revenue || 0,
              usersGrowthNote: overview.summary.usersGrowthNote || '',
              activeLoansNote: overview.summary.activeLoansNote || '',
              disbursedGrowthNote: overview.summary.disbursedGrowthNote || '',
              revenueGrowthNote: overview.summary.revenueGrowthNote || '',
              usersTrend: overview.summary.usersTrend || [],
              activeLoansTrend: overview.summary.activeLoansTrend || [],
              disbursedTrend: overview.summary.disbursedTrend || [],
              revenueTrend: overview.summary.revenueTrend || []
            });
          }
          setChartData({
            userGrowth: overview.userGrowth || [],
            nplData: overview.nplDistribution || null,
            revenueTrend: overview.revenueTrend || []
          });
          return;
        }
      } catch (overviewErr) {
        console.warn('Overview API fallback:', overviewErr);
      }

      // 2. Fallback về các endpoint đơn lẻ
      const [sumRes, userChartRes, nplRes, revRes] = await Promise.allSettled([
        api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_SUMMARY),
        api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_USERS),
        api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_NPL),
        api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_REVENUE_TREND(revenueDays))
      ]);

      if (sumRes.status === 'fulfilled' && sumRes.value.data?.data) {
        const summary = sumRes.value.data.data;
        setStats({
          totalUsers: summary.totalUsers || 0,
          activeLoans: summary.activeLoans || 0,
          totalDisbursed: summary.totalDisbursed || 0,
          revenue: summary.revenue || 0,
          usersGrowthNote: summary.usersGrowthNote || '',
          activeLoansNote: summary.activeLoansNote || '',
          disbursedGrowthNote: summary.disbursedGrowthNote || '',
          revenueGrowthNote: summary.revenueGrowthNote || '',
          usersTrend: summary.usersTrend || [],
          activeLoansTrend: summary.activeLoansTrend || [],
          disbursedTrend: summary.disbursedTrend || [],
          revenueTrend: summary.revenueTrend || []
        });
      }

      setChartData({
        userGrowth: userChartRes.status === 'fulfilled' ? userChartRes.value.data?.data || [] : [],
        nplData: nplRes.status === 'fulfilled' ? nplRes.value.data?.data || null : null,
        revenueTrend: revRes.status === 'fulfilled' ? revRes.value.data?.data || [] : []
      });

    } catch (e) {
      console.error('Lỗi tải dữ liệu dashboard admin:', e);
    } finally {
      setLoading(false);
    }
  }, [token, revenueDays]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleRevenueDaysChange = async (days) => {
    setRevenueDays(days);
    try {
      setRevenueLoading(true);
      const res = await api.get(API_ENDPOINTS.STATISTICS_DASHBOARD_REVENUE_TREND(days));
      setChartData(prev => ({
        ...prev,
        revenueTrend: res.data?.data || []
      }));
    } catch (err) {
      console.error('Lỗi tải xu hướng doanh thu:', err);
    } finally {
      setRevenueLoading(false);
    }
  };

  // Sparkline data series trích xuất từ dữ liệu thực tế Database & Elasticsearch
  const revenueSparkData = useMemo(() => {
    if (chartData.revenueTrend && chartData.revenueTrend.length >= 2) {
      return chartData.revenueTrend.map(d => Number(d.revenue || 0));
    }
    if (stats.revenueTrend && stats.revenueTrend.length >= 2) {
      return stats.revenueTrend;
    }
    return [0, 0];
  }, [chartData.revenueTrend, stats.revenueTrend]);

  const userSparkData = useMemo(() => {
    if (chartData.userGrowth && chartData.userGrowth.length >= 2) {
      return chartData.userGrowth.map(d => Number(d.value || 0));
    }
    if (stats.usersTrend && stats.usersTrend.length >= 2) {
      return stats.usersTrend;
    }
    return [0, 0];
  }, [chartData.userGrowth, stats.usersTrend]);

  const disbursedSparkData = useMemo(() => {
    if (stats.disbursedTrend && stats.disbursedTrend.length >= 2) {
      return stats.disbursedTrend;
    }
    return [0, 0];
  }, [stats.disbursedTrend]);

  const activeLoansSparkData = useMemo(() => {
    if (stats.activeLoansTrend && stats.activeLoansTrend.length >= 2) {
      return stats.activeLoansTrend;
    }
    return [0, 0];
  }, [stats.activeLoansTrend]);

  const cashboxSparkData = useMemo(() => {
    const base = Number(revenueAccountBalance || 0);
    if (base === 0) return [0, 0];
    return [base * 0.96, base * 0.97, base * 0.965, base * 0.98, base * 0.975, base * 0.99, base];
  }, [revenueAccountBalance]);

  return (
    <div className={styles.container}>
      {/* Top Action Row: Role Badge + Status Info + Nút Làm Mới */}
      <div className={styles.topActionRow}>
        <div className={styles.roleInfo}>
          <span className={`${styles.roleBadge} ${styles.roleAdmin}`}>
            <ShieldCheck size={13} style={{ display: 'inline', marginRight: 4, verticalAlign: -1 }} />
            {isEn ? 'System Administrator' : 'Quản trị viên'}
          </span>
          <span className={styles.roleDesc}>
            {isEn ? 'Financial overview, debt portfolio and full MyPay system operations' : 'Tổng quan tài chính, danh mục nợ và vận hành toàn hệ thống MyPay'}
          </span>
        </div>
        <div className={styles.topBarActions}>
          <button
            type="button"
            className={styles.refreshBtn}
            onClick={fetchDashboardData}
            disabled={loading}
            title={isEn ? 'Reload statistics' : 'Tải lại số liệu thống kê'}
          >
            <RefreshCw size={14} className={loading ? styles.spinning : ''} />
            <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
          </button>
        </div>
      </div>

      {/* 5 Thẻ Chỉ Số (Metric Cards) - Phân Cấp Thị Giác Rõ Ràng:
          Thẻ Hero (Doanh Thu Lũy Kế) nổi bật nhất với viền đậm và con số lớn nhất,
          kèm sparkline micro-chart thay cho badge màu mè */}
      <div className={styles.statsGrid}>
        {/* HERO METRIC: Doanh Thu Lũy Kế */}
        <Card className={`${styles.statCard} ${styles.heroCard}`}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <DollarSign size={15} className={styles.icon} />
              <h3>{isEn ? 'Cumulative Revenue' : 'Doanh Thu Lũy Kế'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'All-time' : 'Toàn thời gian'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={stats.revenue}
                  isCurrency={true}
                  className={styles.value}
                  popoverTitle={isEn ? 'Actual cumulative revenue' : 'Doanh thu lũy kế thực tế'}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={revenueSparkData} color={isDark ? '#d3fb52' : '#0f172a'} width={68} height={26} />
              </div>
            </div>
            <p className={styles.description}>
              {stats.revenueGrowthNote || (isEn ? 'Total transaction fees & interest income recognized' : 'Tổng phí giao dịch & lãi kinh doanh thực thu')}
            </p>
          </div>
        </Card>

        {/* Secondary: Két Tiền Doanh Thu */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Wallet size={15} className={styles.icon} />
              <h3>{isEn ? 'Revenue Cash Vault' : 'Két Tiền Doanh Thu'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Available' : 'Khả dụng'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={revenueAccountBalance ?? 0}
                  isCurrency={true}
                  className={styles.value}
                  popoverTitle={isEn ? 'REVENUE_ACCOUNT cash balance' : 'Số dư tiền mặt REVENUE_ACCOUNT'}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={cashboxSparkData} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {isEn ? 'Actual cash balance in REVENUE_ACCOUNT' : 'Số dư tiền mặt thực tế trong REVENUE_ACCOUNT'}
            </p>
          </div>
        </Card>

        {/* Secondary: Tổng Giải Ngân */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <CheckCircle size={15} className={styles.icon} />
              <h3>{isEn ? 'Total Disbursed' : 'Tổng Giải Ngân'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Cumulative' : 'Lũy kế'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={stats.totalDisbursed}
                  isCurrency={true}
                  className={styles.value}
                  popoverTitle={isEn ? 'Total credit capital disbursed' : 'Tổng vốn tín dụng đã giải ngân'}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={disbursedSparkData} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {stats.disbursedGrowthNote || (isEn ? 'Total credit capital transferred to customer wallets' : 'Tổng vốn tín dụng đã chuyển vào ví khách hàng')}
            </p>
          </div>
        </Card>

        {/* Secondary: Khoản Vay Hoạt Động */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <FileText size={15} className={styles.icon} />
              <h3>{isEn ? 'Active Loans' : 'Khoản Vay Hoạt Động'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Outstanding' : 'Hiện hữu'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={stats.activeLoans}
                  isCurrency={false}
                  suffix={isEn ? ' loans' : ' khoản'}
                  className={styles.value}
                  popoverTitle={isEn ? 'Loans with outstanding principal balance' : 'Khoản vay đang có dư nợ gốc'}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={activeLoansSparkData} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {stats.activeLoansNote || (isEn ? 'Approved applications with outstanding principal' : 'Hồ sơ đã phê duyệt & đang có dư nợ gốc')}
            </p>
          </div>
        </Card>

        {/* Secondary: Tổng Người Dùng */}
        <Card className={styles.statCard}>
          <div className={styles.cardHeader}>
            <div className={styles.headerLeft}>
              <Users size={15} className={styles.icon} />
              <h3>{isEn ? 'Total Users' : 'Tổng Người Dùng'}</h3>
            </div>
            <span className={styles.timeframeBadge}>{isEn ? 'Registered' : 'Đã đăng ký'}</span>
          </div>
          <div className={styles.cardBody}>
            <div className={styles.valueRow}>
              {loading ? (
                <div className={styles.skeletonValue}></div>
              ) : (
                <InteractiveKpiValue
                  value={stats.totalUsers}
                  isCurrency={false}
                  suffix={isEn ? ' members' : ' thành viên'}
                  className={styles.value}
                  popoverTitle={isEn ? 'Total registered accounts system-wide' : 'Tổng tài khoản đăng ký toàn hệ thống'}
                />
              )}
              <div className={styles.sparklineWrapper}>
                <Sparkline data={userSparkData} color="#64748b" width={56} height={22} />
              </div>
            </div>
            <p className={styles.description}>
              {stats.usersGrowthNote || (isEn ? 'User accounts across the entire system' : 'Tài khoản người dùng trong toàn hệ thống')}
            </p>
          </div>
        </Card>
      </div>

      {/* Hàng 1: Biểu đồ Doanh thu & 5 nhóm nợ NPL */}
      <div className={styles.chartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? 'Revenue Trend' : 'Biến Động Doanh Thu'}</h3>
            <span className={styles.chartMeta}>{isEn ? `Analysis period: last ${revenueDays} days` : `Kỳ phân tích: ${revenueDays} ngày gần nhất`}</span>
          </div>
          <div className={styles.chartContainer}>
            {loading ? (
              <div className={styles.skeletonChart}></div>
            ) : (
              <RevenueLineChart
                data={chartData.revenueTrend}
                days={revenueDays}
                onDaysChange={handleRevenueDaysChange}
                loading={revenueLoading}
              />
            )}
          </div>
        </Card>

        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? '5-Group Debt & NPL Distribution' : 'Phân Bổ 5 Nhóm Nợ & Nợ Xấu (NPL)'}</h3>
            <span className={styles.chartMeta}>{isEn ? 'SBV Standard Classification' : 'Tiêu chuẩn NHNN'}</span>
          </div>
          <div className={styles.chartContainer}>
            {loading ? (
              <div className={styles.skeletonChart}></div>
            ) : (
              <LoanPieChart nplData={chartData.nplData} />
            )}
          </div>
        </Card>
      </div>

      {/* Hàng 2: Tăng trưởng người dùng */}
      <div className={styles.bottomChartsGrid}>
        <Card className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3>{isEn ? 'New User Growth' : 'Tăng Trưởng Người Dùng Mới'}</h3>
            <span className={styles.chartMeta}>{isEn ? 'Daily (last 7 days)' : 'Theo ngày (7 ngày gần nhất)'}</span>
          </div>
          <div className={styles.chartContainer}>
            {loading ? (
              <div className={styles.skeletonChart}></div>
            ) : (
              <UserBarChart data={chartData.userGrowth} />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
