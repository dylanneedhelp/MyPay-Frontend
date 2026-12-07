import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from '../../components/Card/Card';
import {
  Calendar,
  Clock,
  Search,
  RefreshCw,
  UserCheck,
  AlertTriangle,
  CalendarCheck,
  FileSpreadsheet,
  ShieldCheck
} from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { InteractiveKpiValue } from '../../components/InteractiveKpiValue/InteractiveKpiValue';
import { Sparkline } from '../../components/Sparkline/Sparkline';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import styles from './Attendance.module.scss';

export const Attendance = () => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const isEn = language === 'en';

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'logs'

  // Data states
  const [summaryList, setSummaryList] = useState([]);
  const [logsList, setLogsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch monthly data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [sumRes, logsRes] = await Promise.all([
        api.get(API_ENDPOINTS.ATTENDANCE.SUMMARY(selectedMonth, selectedYear, selectedDept)),
        api.get(API_ENDPOINTS.ATTENDANCE.LOGS(selectedMonth, selectedYear, selectedDept))
      ]);

      if (sumRes.data?.code === 200 && Array.isArray(sumRes.data.data)) {
        setSummaryList(sumRes.data.data);
      } else if (Array.isArray(sumRes.data)) {
        setSummaryList(sumRes.data);
      } else {
        setSummaryList([]);
      }

      if (logsRes.data?.code === 200 && Array.isArray(logsRes.data.data)) {
        setLogsList(logsRes.data.data);
      } else if (Array.isArray(logsRes.data)) {
        setLogsList(logsRes.data);
      } else {
        setLogsList([]);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu chấm công:', err);
      setSummaryList([]);
      setLogsList([]);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear, selectedDept]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // KPI calculations
  const totalEmployees = Array.isArray(summaryList) ? summaryList.length : 0;
  const avgCompliance = totalEmployees > 0
    ? Math.round(summaryList.reduce((acc, curr) => acc + (curr.complianceRate != null ? curr.complianceRate : 0), 0) / totalEmployees)
    : 0;
  const totalLateCases = Array.isArray(summaryList)
    ? summaryList.reduce((acc, curr) => acc + (curr.totalLateDays || 0), 0)
    : 0;
  const totalLeaveDays = Array.isArray(summaryList)
    ? summaryList.reduce((acc, curr) => acc + (curr.totalLeaveDays || 0), 0)
    : 0;

  // Chuỗi xu hướng 7 ngày thực tế trích xuất từ nhật ký logsList của CSDL
  const { complianceTrend, employeesTrend, lateTrend, leaveTrend } = useMemo(() => {
    if (!Array.isArray(logsList) || logsList.length === 0) {
      return {
        complianceTrend: [avgCompliance, avgCompliance],
        employeesTrend: [totalEmployees, totalEmployees],
        lateTrend: [totalLateCases, totalLateCases],
        leaveTrend: [totalLeaveDays, totalLeaveDays]
      };
    }
    const dateMap = {};
    logsList.forEach(log => {
      if (!log || !log.attendanceDate) return;
      const d = String(log.attendanceDate);
      if (!dateMap[d]) {
        dateMap[d] = { total: 0, onTime: 0, late: 0, leave: 0 };
      }
      dateMap[d].total += 1;
      if (log.status === 'LEAVE' || log.attendanceType === 'LEAVE') {
        dateMap[d].leave += 1;
      } else if (log.status === 'LATE' || (log.lateMinutes && log.lateMinutes > 0)) {
        dateMap[d].late += 1;
      } else if (log.status === 'PRESENT' || log.status === 'ON_TIME') {
        dateMap[d].onTime += 1;
      }
    });

    const sortedDates = Object.keys(dateMap).sort();
    const recentDates = sortedDates.slice(-7);

    if (recentDates.length === 0) {
      return {
        complianceTrend: [avgCompliance, avgCompliance],
        employeesTrend: [totalEmployees, totalEmployees],
        lateTrend: [totalLateCases, totalLateCases],
        leaveTrend: [totalLeaveDays, totalLeaveDays]
      };
    }

    const comp = recentDates.map(d => {
      const item = dateMap[d];
      const worked = item.onTime + item.late;
      return worked > 0 ? Math.round((item.onTime / worked) * 100) : 0;
    });
    const emp = recentDates.map(d => dateMap[d].total);
    const late = recentDates.map(d => dateMap[d].late);
    const leave = recentDates.map(d => dateMap[d].leave);

    return {
      complianceTrend: comp.length >= 2 ? comp : [comp[0] ?? avgCompliance, comp[0] ?? avgCompliance],
      employeesTrend: emp.length >= 2 ? emp : [emp[0] ?? totalEmployees, emp[0] ?? totalEmployees],
      lateTrend: late.length >= 2 ? late : [late[0] ?? totalLateCases, late[0] ?? totalLateCases],
      leaveTrend: leave.length >= 2 ? leave : [leave[0] ?? totalLeaveDays, leave[0] ?? totalLeaveDays]
    };
  }, [logsList, avgCompliance, totalEmployees, totalLateCases, totalLeaveDays]);

  // Filtered summary
  const filteredSummary = (Array.isArray(summaryList) ? summaryList : []).filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.employeeName && item.employeeName.toLowerCase().includes(q)) ||
      (item.employeeId && item.employeeId.toLowerCase().includes(q)) ||
      (item.department && item.department.toLowerCase().includes(q))
    );
  });

  // Filtered logs
  const filteredLogs = (Array.isArray(logsList) ? logsList : []).filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.employeeName && item.employeeName.toLowerCase().includes(q)) ||
      (item.employeeId && item.employeeId.toLowerCase().includes(q))
    );
  });

  const formatTime = (dateStr) => {
    if (!dateStr) return '--:--';
    const d = new Date(dateStr);
    return d.toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={styles.attendancePage}>
      {/* 1. HERO PUNCH WIDGET & HEADER */}
      <div className={styles.punchWidgetCard}>
        <div className={styles.widgetLeft}>
          <div className={styles.clockIconWrapper}>
            <Clock size={28} />
          </div>
          <div className={styles.timeMeta}>
            <div className={styles.digitalClock}>
              {currentDate.toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false })}
            </div>
            <div className={styles.dateMeta}>
              {currentDate.toLocaleDateString(isEn ? 'en-US' : 'vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
            </div>
          </div>
        </div>

        <div className={styles.widgetCenter}>
          <div className={styles.statusLabel}>{isEn ? 'Company-wide Staff Attendance & Timesheet Monitoring' : 'Giám sát dữ liệu chấm công toàn công ty'}</div>
          <div className={styles.statusBadgeRow}>
            <span className={styles.pillActive}>
              <ShieldCheck size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              {isEn ? 'Synchronized live from Mobile App & QR Kiosk' : 'Dữ liệu đồng bộ trực tiếp từ App Chấm công & Kiosk QR'}
            </span>
            <span className={styles.pillMuted}>{isEn ? 'Standard shift: 08:30 - 17:30 (8.0h/day)' : 'Ca chuẩn: 08:30 - 17:30 (8.0h/ngày)'}</span>
          </div>
        </div>

        <div className={styles.widgetRight}>
          <button
            className={styles.refreshBtn}
            onClick={fetchData}
            disabled={loading}
            title={isEn ? 'Refresh latest attendance data' : 'Tải lại dữ liệu chấm công mới nhất'}
          >
            <RefreshCw size={16} className={loading ? styles.spinning : ''} />
            <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
          </button>
        </div>
      </div>

      {/* 2. KPI METRICS (4 CARDS WITH HERO HIERARCHY) */}
      <div className={styles.kpiGrid}>
        <Card className={`${styles.kpiCard} ${styles.heroKpiCard}`}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Punctuality Rate (Compliance)' : 'Tỷ Lệ Đúng Giờ (Tuân Thủ)'}</span>
            <CalendarCheck size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={avgCompliance}
              isCurrency={false}
              suffix="%"
              className={styles.kpiValue}
              popoverTitle={isEn ? 'On-time attendance compliance rate' : 'Tỷ lệ tuân thủ đúng giờ làm việc'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={complianceTrend}
                color={isDark ? '#d3fb52' : '#0f172a'}
                width={64}
                height={24}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>
            {isEn ? `Standard Shift 08:30 - 17:30 (${selectedMonth}/${selectedYear})` : `Tiêu chuẩn ca 08:30 - 17:30 (Tháng ${selectedMonth}/${selectedYear})`}
          </div>
        </Card>

        <Card className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Monitored Employees' : 'Nhân Sự Theo Dõi'}</span>
            <UserCheck size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={totalEmployees}
              isCurrency={false}
              suffix={isEn ? ' staff' : ' nhân sự'}
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Total active staff under tracking' : 'Toàn bộ nhân sự chính thức theo dõi'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={employeesTrend}
                color={isDark ? '#9ba1b0' : '#64748b'}
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>{isEn ? 'All active staff members' : 'Toàn bộ nhân sự chính thức'}</div>
        </Card>

        <Card className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Monthly Late Occurrences' : 'Lượt Đi Muộn Trong Tháng'}</span>
            <AlertTriangle size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={totalLateCases}
              isCurrency={false}
              suffix={isEn ? ' times' : ' lượt'}
              color={totalLateCases > 0 ? '#ef4444' : (isDark ? '#10b981' : '#14151c')}
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Total late check-in occurrences this month' : 'Tổng lượt phát sinh trễ giờ trong tháng'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={lateTrend}
                color={totalLateCases > 0 ? '#ef4444' : '#10b981'}
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>{isEn ? 'Total instances of late check-ins' : 'Tổng số lần phát sinh trễ giờ'}</div>
        </Card>

        <Card className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span>{isEn ? 'Approved Leave Days' : 'Ngày Nghỉ Phép Đăng Ký'}</span>
            <Calendar size={18} className={styles.icon} />
          </div>
          <div className={styles.valueRow}>
            <InteractiveKpiValue
              value={totalLeaveDays}
              isCurrency={false}
              suffix={isEn ? ' days' : ' ngày'}
              className={styles.kpiValue}
              popoverTitle={isEn ? 'Total registered and approved leave days' : 'Tổng số ngày nghỉ phép đăng ký'}
            />
            <div className={styles.sparklineWrapper}>
              <Sparkline
                data={leaveTrend}
                color={isDark ? '#9ba1b0' : '#64748b'}
                width={56}
                height={22}
              />
            </div>
          </div>
          <div className={styles.kpiSub}>{isEn ? 'Paid leave, sick leave & personal' : 'Phép năm, ốm đau & việc riêng'}</div>
        </Card>
      </div>

      {/* 3. CONTROLS & TABS */}
      <Card className={styles.mainCard}>
        <div className={styles.cardToolbar}>
          <div className={styles.tabPills}>
            <button
              className={`${styles.tabBtn} ${activeTab === 'summary' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('summary')}
            >
              <FileSpreadsheet size={16} />
              <span>{isEn ? 'Monthly Attendance Summary' : 'Bảng Tổng Hợp Công Tháng'}</span>
            </button>
            <button
              className={`${styles.tabBtn} ${activeTab === 'logs' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('logs')}
            >
              <CalendarCheck size={16} />
              <span>{isEn ? 'Detailed Clock-in Logs' : 'Nhật Ký Chấm Công Chi Tiết'}</span>
            </button>
          </div>

          <div className={styles.filterGroup}>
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

            <button
              className={styles.refreshBtn}
              onClick={fetchData}
              disabled={loading}
              title={isEn ? 'Refresh data' : 'Làm mới dữ liệu'}
            >
              <RefreshCw size={16} className={loading ? styles.spinning : ''} />
            </button>
          </div>
        </div>

        {/* 4. CONTENT TABLES */}
        {loading ? (
          <div className={styles.skeletonBox}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className={styles.skeletonRow}></div>
            ))}
          </div>
        ) : activeTab === 'summary' ? (
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{isEn ? 'Staff ID' : 'Mã NV'}</th>
                  <th>{isEn ? 'Full Name' : 'Họ và Tên'}</th>
                  <th>{isEn ? 'Department' : 'Phòng Ban'}</th>
                  <th>{isEn ? 'Role' : 'Vai Trò'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Actual Work Days' : 'Ngày Công TT'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Total Hours' : 'Tổng Giờ Làm'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Late Instances' : 'Lượt Đi Muộn'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Leave Days' : 'Nghỉ Phép'}</th>
                  <th>{isEn ? 'Punctuality Rate' : 'Tỷ Lệ Đúng Giờ'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredSummary.length > 0 ? (
                  filteredSummary.map((item) => (
                    <tr key={item.employeeId}>
                      <td className={styles.fw600}>
                        {item.employeeId ? item.employeeId.substring(0, 8) : 'N/A'}
                      </td>
                      <td>
                        <div className={styles.userCell}>
                          {item.avatar ? (
                            <img src={item.avatar} alt={item.employeeName} className={styles.avatarImg} />
                          ) : (
                            <div className={styles.avatarFallback}>
                              {item.employeeName ? item.employeeName.charAt(0).toUpperCase() : 'NV'}
                            </div>
                          )}
                          <span className={styles.userName}>{item.employeeName}</span>
                        </div>
                      </td>
                      <td>{item.department || 'N/A'}</td>
                      <td>
                        <span className={`${styles.roleBadge} ${styles['role_' + (item.role || 'STAFF')]}`}>
                          {item.role || 'STAFF'}
                        </span>
                      </td>
                      <td className={styles.textCenter}>
                        <strong>{item.totalWorkDays}</strong> / 22
                      </td>
                      <td className={styles.textCenter}>{item.totalWorkHours}h</td>
                      <td className={styles.textCenter}>
                        <span className={item.totalLateDays > 0 ? styles.lateCount : ''}>
                          {item.totalLateDays}
                        </span>
                      </td>
                      <td className={styles.textCenter}>{item.totalLeaveDays}</td>
                      <td>
                        <div className={styles.complianceCell}>
                          <div className={styles.progressBar}>
                            <div
                              className={styles.progressFill}
                              style={{
                                width: `${item.complianceRate}%`,
                                backgroundColor: item.complianceRate >= 90 ? '#10b981' : item.complianceRate >= 75 ? '#f59e0b' : '#ef4444'
                              }}
                            />
                          </div>
                          <span className={styles.complianceText}>{item.complianceRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className={styles.emptyText}>
                      {isEn ? 'No attendance records match your criteria.' : 'Không tìm thấy dữ liệu chấm công phù hợp.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{isEn ? 'Date' : 'Ngày Chấm Công'}</th>
                  <th>{isEn ? 'Staff Member' : 'Nhân Viên'}</th>
                  <th>{isEn ? 'Department' : 'Phòng Ban'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Check-in' : 'Giờ Vào'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Check-out' : 'Giờ Ra'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Work Hours' : 'Giờ Làm'}</th>
                  <th className={styles.textCenter}>{isEn ? 'Status' : 'Trạng Thái'}</th>
                  <th>{isEn ? 'Notes' : 'Ghi Chú'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td className={styles.fw600}>
                        {log.attendanceDate ? new Date(log.attendanceDate).toLocaleDateString(isEn ? 'en-US' : 'vi-VN') : '--'}
                      </td>
                      <td>
                        <span className={styles.userName}>{log.employeeName}</span>
                      </td>
                      <td>{log.department}</td>
                      <td className={styles.textCenter}>
                        {formatTime(log.checkInTime)}
                        {log.lateMinutes > 0 && (
                          <span className={styles.lateDetail}> (+{log.lateMinutes}{isEn ? 'm' : 'p'})</span>
                        )}
                      </td>
                      <td className={styles.textCenter}>
                        {formatTime(log.checkOutTime)}
                        {log.earlyLeaveMinutes > 0 && (
                          <span className={styles.earlyDetail}> (-{log.earlyLeaveMinutes}{isEn ? 'm' : 'p'})</span>
                        )}
                      </td>
                      <td className={styles.textCenter}>{log.workHours ? `${log.workHours}h` : '--'}</td>
                      <td className={styles.textCenter}>
                        <span className={`${styles.statusBadge} ${styles['status_' + (log.status || 'UNKNOWN')]}`}>
                          {log.status === 'ON_TIME' && (isEn ? 'On Time' : 'Đúng giờ')}
                          {log.status === 'LATE' && (isEn ? 'Late' : 'Đi muộn')}
                          {log.status === 'EARLY_LEAVE' && (isEn ? 'Early Leave' : 'Về sớm')}
                          {log.status === 'LATE_AND_EARLY' && (isEn ? 'Late & Early' : 'Muộn & Về sớm')}
                          {log.status === 'ON_LEAVE' && (isEn ? 'On Leave' : 'Nghỉ phép')}
                          {(!log.status || log.status === 'PRESENT') && (isEn ? 'Present' : 'Có mặt')}
                        </span>
                      </td>
                      <td className={styles.noteCell}>{log.note || '--'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className={styles.emptyText}>
                      {isEn ? 'No detailed clock-in logs found for this period.' : 'Không có bản ghi chi tiết nào trong tháng này.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
