import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import {
  Award,
  Clock,
  DollarSign,
  RefreshCw,
  ExternalLink,
  Briefcase,
  Zap,
  BarChart3,
  FileSpreadsheet
} from 'lucide-react';
import { PayslipModal } from '../../components/Payroll/PayslipModal';
import { InteractiveKpiValue } from '../../components/InteractiveKpiValue/InteractiveKpiValue';
import { Sparkline } from '../../components/Sparkline/Sparkline';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import styles from './MyWorkspace.module.scss';

export const MyWorkspace = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const isEn = language === 'en';
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [loading, setLoading] = useState(true);
  const [performance, setPerformance] = useState(null);
  const [historyList, setHistoryList] = useState([]);
  const [payslipData, setPayslipData] = useState(null);
  const [isPayslipModalOpen, setIsPayslipModalOpen] = useState(false);
  const [loadingPayslip, setLoadingPayslip] = useState(false);

  // Lấy dữ liệu hiệu suất và lịch sử chấm công
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [perfRes, histRes] = await Promise.all([
        api.get(API_ENDPOINTS.PAYROLL.MY_PERFORMANCE(selectedMonth, selectedYear)),
        api.get(API_ENDPOINTS.ATTENDANCE.MY_HISTORY(selectedMonth, selectedYear))
      ]);

      if (perfRes.data?.code === 200) {
        setPerformance(perfRes.data.data);
      }
      if (histRes.data?.code === 200) {
        setHistoryList(histRes.data.data || []);
      }
    } catch (err) {
      console.error('Lỗi lấy dữ liệu cá nhân:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Xem phiếu lương điện tử
  const handleOpenPayslip = async () => {
    try {
      setLoadingPayslip(true);
      const res = await api.get(API_ENDPOINTS.PAYROLL.MY_PAYSLIP(selectedMonth, selectedYear));
      if (res.data?.code === 200 && res.data.data) {
        setPayslipData(res.data.data);
        setIsPayslipModalOpen(true);
      } else {
        alert(isEn
          ? `No official payslip available for ${selectedMonth}/${selectedYear}. Please contact Accounting or wait for Admin approval.`
          : `Chưa có bảng lương chính thức cho Tháng ${selectedMonth}/${selectedYear}. Vui lòng liên hệ Kế toán hoặc chờ Quản trị duyệt.`
        );
      }
    } catch (err) {
      console.error('Lỗi xem phiếu lương:', err);
      alert(isEn ? 'Unable to load payslip. Please try again later.' : 'Không thể tải phiếu lương cá nhân. Vui lòng kiểm tra lại sau.');
    } finally {
      setLoadingPayslip(false);
    }
  };

  const formatVnd = (val) => {
    return (val || 0).toLocaleString('vi-VN') + ' ₫';
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '--:--';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' });
  };

  // Tính max task count cho chart scale
  const maxWeeklyTasks = performance?.weeklyStats?.reduce(
    (max, item) => Math.max(max, item.tasksCount || item.taskCount || 0),
    1
  ) || 1;

  // Chuẩn hóa trường dữ liệu đồng bộ giữa Frontend và Backend DTO
  const completedTasks = performance?.kpiCompleted ?? performance?.completedTasks ?? 0;
  const kpiTarget = performance?.kpiTarget ?? 0;
  const kpiRate = performance?.kpiBonusRate ?? performance?.kpiRatePerTask ?? 0;
  const actualWorkDays = performance?.totalWorkDays ?? performance?.actualWorkDays ?? 0;
  const lateDays = performance?.totalLateDays ?? performance?.lateDays ?? 0;
  const leaveDays = performance?.totalLeaveDays ?? performance?.leaveDays ?? 0;
  const totalWorkHours = performance?.totalWorkHours ?? 0;

  return (
    <div className={styles.workspaceContainer}>
      {/* 1. TOP HEADER & CONTROLS */}
      <div className={styles.pageHeader}>
        <div className={styles.titleArea}>
          <div className={styles.badgeLabel}>
            <Briefcase size={14} />
            <span>{t('myWorkspace.badge', 'KHÔNG GIAN NĂNG SUẤT CÁ NHÂN')}</span>
          </div>
          <h1>{t('myWorkspace.title', 'Hiệu Suất & Thu Nhập Của Tôi')}</h1>
          <p>
            {t('myWorkspace.subtitle', 'Theo dõi tiến độ KPI, nhịp độ công việc theo tuần, lịch sử chấm công và phiếu lương cá nhân minh bạch.')}
          </p>
        </div>

        <div className={styles.actionControls}>
          <div className={styles.monthSelector}>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className={styles.selectInput}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>{isEn ? `Month ${m}` : `Tháng ${m}`}</option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className={styles.selectInput}
            >
              {[selectedYear - 1, selectedYear, selectedYear + 1].map((y) => (
                <option key={y} value={y}>{isEn ? `Year ${y}` : `Năm ${y}`}</option>
              ))}
            </select>
          </div>

          <Button
            variant="secondary"
            className={styles.refreshBtn}
            onClick={fetchData}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? styles.spinning : ''} />
          </Button>

          <Button
            variant="primary"
            className={styles.payslipBtn}
            onClick={handleOpenPayslip}
            disabled={loadingPayslip}
          >
            <FileSpreadsheet size={16} />
            <span>{loadingPayslip ? (isEn ? 'Opening...' : 'Đang mở...') : (isEn ? 'Payslip' : 'Phiếu Lương')}</span>
          </Button>
        </div>
      </div>

      {/* 2. HERO BANNER PROFILE & OVERALL PROGRESS */}
      <div className={styles.heroCard}>
        <div className={styles.heroLeft}>
          <div className={styles.avatarPlaceholder}>
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className={styles.heroProfileInfo}>
            <div className={styles.employeeName}>
              {performance?.employeeName || user?.name || (isEn ? 'Staff' : 'Nhân viên')}
            </div>
            <div className={styles.employeeMeta}>
              <span className={styles.metaBadge}>{isEn ? 'Staff ID:' : 'Mã NV:'} {performance?.employeeId || user?.employeeId || user?.id || '--'}</span>
              <span className={styles.metaBadge}>{isEn ? 'Dept:' : 'Phòng ban:'} {performance?.department || (isEn ? 'Operations' : 'Nghiệp vụ')}</span>
            </div>
          </div>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.progressInfo}>
            <div className={styles.progressLabelRow}>
              <span>{isEn ? 'Monthly KPI Progress:' : 'Tiến độ hoàn thành KPI tháng:'}</span>
              <span className={styles.percentageText}>{performance?.kpiCompletionRate || 0}%</span>
            </div>
            <div className={styles.progressBarBg}>
              <div
                className={styles.progressBarFill}
                style={{ width: `${Math.min(performance?.kpiCompletionRate || 0, 100)}%` }}
              />
            </div>
          </div>
          <div className={styles.kpiNote}>
            {performance?.kpiCompletionRate >= 100
              ? (isEn ? '🎉 Outstanding! You exceeded this month\'s KPI target.' : '🎉 Xuất sắc! Bạn đã vượt chỉ tiêu KPI được giao trong tháng.')
              : (isEn ? `Complete ${Math.max(0, kpiTarget - completedTasks)} more tasks to reach 100% KPI.` : `Cần hoàn thành thêm ${Math.max(0, kpiTarget - completedTasks)} công việc để đạt 100% KPI.`)}
          </div>
        </div>
      </div>

      {/* 3. 4 METRIC CARDS (WITH HERO HIERARCHY) */}
      <div className={styles.metricGrid}>
        <Card className={`${styles.metricCard} ${styles.heroMetricCard}`}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>{isEn ? 'Estimated Net Pay' : 'Lương Net Dự Kiến (Thực Lĩnh)'}</span>
            <DollarSign size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={performance?.estimatedNetSalary || 0}
              isCurrency={true}
              className={styles.metricMainValue}
              popoverTitle={isEn ? 'Estimated net pay based on current progress' : 'Ước tính thực lĩnh theo tiến độ hiện tại'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  performance?.salaryHistoryTrend && performance.salaryHistoryTrend.length >= 2
                    ? performance.salaryHistoryTrend
                    : [Number(performance?.estimatedNetSalary || 0), Number(performance?.estimatedNetSalary || 0)]
                }
                color="#0f172a"
                width={64}
                height={24}
              />
            </div>
          </div>
          <div className={styles.metricSubText}>
            <span className={`${styles.statusPill} ${styles['status_' + (performance?.payrollStatus || 'DRAFT')]}`}>
              {performance?.payrollStatus === 'PAID' && (isEn ? 'Paid into Account' : 'Đã thanh toán vào tài khoản')}
              {performance?.payrollStatus === 'APPROVED' && (isEn ? 'Approved (Pending Transfer)' : 'Đã duyệt (Chờ chuyển khoản)')}
              {(!performance?.payrollStatus || performance?.payrollStatus === 'DRAFT') && (isEn ? 'Estimated by current progress' : 'Dự kiến theo tiến độ hiện tại')}
            </span>
          </div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>{isEn ? 'Productivity & KPI' : 'Năng Suất & KPI'}</span>
            <Award size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={completedTasks}
              isCurrency={false}
              suffix={` / ${kpiTarget}`}
              className={styles.metricMainValue}
              rawFullValue={`${completedTasks} / ${kpiTarget} ${isEn ? 'tasks completed' : 'task hoàn thành'}`}
              popoverTitle={isEn ? 'KPI Target Completion Progress' : 'Tiến độ hoàn thành chỉ tiêu KPI'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  performance?.weeklyTaskTrend && performance.weeklyTaskTrend.length >= 2
                    ? performance.weeklyTaskTrend
                    : [Number(completedTasks), Number(completedTasks)]
                }
                color="#64748b"
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.metricSubText}>
            {isEn ? 'Commission rate:' : 'Đơn giá thưởng:'} <strong>{formatVnd(kpiRate)}/{isEn ? 'task' : 'task'}</strong>
          </div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>{isEn ? 'Estimated KPI Bonus' : 'Tạm Tính Thưởng KPI'}</span>
            <Zap size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={performance?.estimatedKpiBonus || 0}
              isCurrency={true}
              className={styles.metricMainValue}
              popoverTitle={isEn ? 'KPI bonus estimated from productivity' : 'Tiền thưởng KPI tạm tính theo năng suất'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  performance?.kpiHistoryTrend && performance.kpiHistoryTrend.length >= 2
                    ? performance.kpiHistoryTrend
                    : [Number(performance?.estimatedKpiBonus || 0), Number(performance?.estimatedKpiBonus || 0)]
                }
                color="#16a34a"
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.metricSubText}>
            {isEn ? 'Credited directly to monthly payroll' : 'Cộng trực tiếp vào kỳ thanh toán lương'}
          </div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricHeader}>
            <span className={styles.metricTitle}>{isEn ? 'Work Days & Punctuality' : 'Ngày Công & Đúng Giờ'}</span>
            <Clock size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={actualWorkDays}
              isCurrency={false}
              suffix={isEn ? ` days (${totalWorkHours}h)` : ` ngày (${totalWorkHours}h)`}
              className={styles.metricMainValue}
              rawFullValue={isEn ? `${actualWorkDays} actual work days (${totalWorkHours} working hours)` : `${actualWorkDays} ngày công thực tế (${totalWorkHours} giờ làm việc)`}
              popoverTitle={isEn ? 'Actual work days & recorded hours' : 'Số ngày công & giờ làm việc thực tế'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={
                  performance?.weeklyHoursTrend && performance.weeklyHoursTrend.length >= 2
                    ? performance.weeklyHoursTrend
                    : [Number(actualWorkDays), Number(actualWorkDays)]
                }
                color="#64748b"
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.metricSubText}>
            {isEn ? 'Late:' : 'Muộn:'} <span className={lateDays > 0 ? styles.textRed : ''}>{lateDays} {isEn ? 'times' : 'lần'}</span> | {isEn ? 'Leave:' : 'Phép:'} {leaveDays} {isEn ? 'days' : 'ngày'}
          </div>
        </Card>
      </div>

      {/* 4. WEEKLY PERFORMANCE CHART & VELOCITY */}
      <div className={styles.chartSectionCard}>
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTitleBox}>
            <BarChart3 size={20} />
            <div>
              <h3>{isEn ? '4-Week Work Pacing & Output' : 'Nhịp Độ Hoàn Thành Công Việc 4 Tuần'}</h3>
              <p>{isEn ? 'Weekly processed dossiers and recorded working hours distribution' : 'Thống kê số lượng hồ sơ xử lý và tổng thời gian làm việc phân bổ theo từng tuần'}</p>
            </div>
          </div>
          <div className={styles.chartLegends}>
            <div className={styles.legendItem}>
              <span className={styles.legendColorTask} />
              <span>{isEn ? 'Tasks Processed' : 'Hồ sơ đã xử lý'}</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.legendColorHours} />
              <span>{isEn ? 'Actual Work Hours' : 'Giờ làm việc thực tế'}</span>
            </div>
          </div>
        </div>

        <div className={styles.chartBody}>
          <div className={styles.chartGrid}>
            {(performance?.weeklyStats || []).map((week, idx) => {
              const count = week.tasksCount ?? week.taskCount ?? 0;
              const taskHeight = Math.max(Math.round((count / Math.max(maxWeeklyTasks, 5)) * 120), 8);
              const label = isEn ? `Week ${week.weekNumber || (idx + 1)}` : (week.weekLabel || `Tuần ${week.weekNumber || (idx + 1)}`);
              return (
                <div key={week.weekNumber || idx} className={styles.chartColumn}>
                  <div className={styles.barsWrapper}>
                    <div
                      className={styles.barTask}
                      style={{ height: `${taskHeight}px` }}
                      title={`${label}: ${count} ${isEn ? 'tasks' : 'hồ sơ'}`}
                    >
                      <span className={styles.barLabel}>{count}</span>
                    </div>
                  </div>
                  <div className={styles.weekLabel}>{label}</div>
                  <div className={styles.hoursMeta}>{week.workHours || 0}h {isEn ? 'work' : 'làm'}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. INDIVIDUAL ATTENDANCE LOG TABLE */}
      <Card className={styles.tableCard}>
        <div className={styles.tableCardHeader}>
          <div className={styles.tableTitleBox}>
            <FileSpreadsheet size={20} />
            <div>
              <h3>{isEn ? `Attendance Log - ${selectedMonth}/${selectedYear}` : `Nhật Ký Chấm Công Tháng ${selectedMonth}/${selectedYear}`}</h3>
              <p>{isEn ? 'Recorded clock-in, clock-out times and calculated working hours from personal kiosk app' : 'Bản ghi thời gian vào ca, ra ca và tổng số giờ ghi nhận từ ứng dụng điểm danh cá nhân'}</p>
            </div>
          </div>
        </div>

        <div className={styles.tableResponsive}>
          <table className={styles.logTable}>
            <thead>
              <tr>
                <th>{isEn ? 'Work Date' : 'Ngày làm việc'}</th>
                <th>{isEn ? 'Clock In' : 'Giờ vào ca'}</th>
                <th>{isEn ? 'Clock Out' : 'Giờ ra ca'}</th>
                <th className={styles.textCenter}>{isEn ? 'Total Hours' : 'Tổng giờ'}</th>
                <th className={styles.textCenter}>{isEn ? 'Status' : 'Trạng thái'}</th>
                <th>{isEn ? 'Notes' : 'Ghi chú'}</th>
              </tr>
            </thead>
            <tbody>
              {historyList.length > 0 ? (
                historyList.map((log, index) => (
                  <tr key={index}>
                    <td className={styles.dateCol}>
                      <strong>{formatDate(log.workDate)}</strong>
                    </td>
                    <td>{formatTime(log.checkInTime)}</td>
                    <td>{formatTime(log.checkOutTime)}</td>
                    <td className={styles.textCenter}>
                      {log.workHours ? <strong>{log.workHours}h</strong> : '--'}
                    </td>
                    <td className={styles.textCenter}>
                      <span className={`${styles.statusBadge} ${styles['status_' + (log.status || 'UNKNOWN')]}`}>
                        {log.status === 'ON_TIME' && (isEn ? 'On Time' : 'Đúng giờ')}
                        {log.status === 'LATE' && (isEn ? 'Late' : 'Đi muộn')}
                        {log.status === 'EARLY_LEAVE' && (isEn ? 'Early Leave' : 'Về sớm')}
                        {log.status === 'LATE_AND_EARLY' && (isEn ? 'Late & Early Leave' : 'Muộn & Về sớm')}
                        {log.status === 'ON_LEAVE' && (isEn ? 'On Leave' : 'Nghỉ phép')}
                        {(!log.status || log.status === 'PRESENT') && (isEn ? 'Present' : 'Có mặt')}
                      </span>
                    </td>
                    <td className={styles.noteCol}>{log.note || '--'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className={styles.emptyTable}>
                    {isEn ? `No attendance records found for ${selectedMonth}/${selectedYear}.` : `Chưa có nhật ký chấm công nào trong tháng ${selectedMonth}/${selectedYear}.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 6. PAYSLIP MODAL INTEGRATION */}
      {isPayslipModalOpen && payslipData && (
        <PayslipModal
          payroll={payslipData}
          onClose={() => setIsPayslipModalOpen(false)}
          onPaymentSuccess={() => {
            fetchData();
          }}
        />
      )}
    </div>
  );
};
