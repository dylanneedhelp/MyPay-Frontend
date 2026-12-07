import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Sun, Moon, Globe, Shield } from 'lucide-react';
import { Sidebar } from '../../components/Sidebar/Sidebar';
import { FlagIcon } from '../../components/FlagIcon/FlagIcon';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import styles from './DashboardLayout.module.scss';

const getPageMetaKeys = (pathname) => {
  if (pathname === '/customers') {
    return { titleKey: 'header.customersTitle', subtitleKey: 'header.customersSubtitle', defaultTitle: 'Khách hàng', defaultSubtitle: 'Quản lý tài khoản, trạng thái ví và hồ sơ 360 khách hàng' };
  }
  if (pathname === '/transactions') {
    return { titleKey: 'header.transactionsTitle', subtitleKey: 'header.transactionsSubtitle', defaultTitle: 'Sổ cái dòng tiền', defaultSubtitle: 'Theo dõi, đối soát dòng tiền và lịch sử giao dịch toàn hệ sinh thái' };
  }
  if (pathname === '/ekyc') {
    return { titleKey: 'header.ekycTitle', subtitleKey: 'header.ekycSubtitle', defaultTitle: 'Thẩm định eKYC', defaultSubtitle: 'Kiểm tra và xác thực hồ sơ định danh điện tử khách hàng' };
  }
  if (pathname === '/appraise') {
    return { titleKey: 'header.appraiseTitle', subtitleKey: 'header.appraiseSubtitle', defaultTitle: 'Thẩm định hồ sơ', defaultSubtitle: 'Đánh giá năng lực tài chính và thẩm định khoản vay' };
  }
  if (pathname === '/approve') {
    return { titleKey: 'header.approveTitle', subtitleKey: 'header.approveSubtitle', defaultTitle: 'Phê duyệt khoản vay', defaultSubtitle: 'Quyết định phê duyệt hạn mức tín dụng hồ sơ vay' };
  }
  if (pathname === '/disburse') {
    return { titleKey: 'header.disburseTitle', subtitleKey: 'header.disburseSubtitle', defaultTitle: 'Giải ngân', defaultSubtitle: 'Xử lý lệnh giải ngân vốn vay vào ví khách hàng' };
  }
  if (pathname === '/employees') {
    return { titleKey: 'header.employeesTitle', subtitleKey: 'header.employeesSubtitle', defaultTitle: 'Nhân viên', defaultSubtitle: 'Quản lý danh sách, hồ sơ và phân quyền nhân viên' };
  }
  if (pathname === '/interest-rates') {
    return { titleKey: 'header.interestRatesTitle', subtitleKey: 'header.interestRatesSubtitle', defaultTitle: 'Gói lãi suất', defaultSubtitle: 'Cấu hình danh mục gói vay và chính sách lãi suất' };
  }
  if (pathname === '/attendance') {
    return { titleKey: 'header.attendanceTitle', subtitleKey: 'header.attendanceSubtitle', defaultTitle: 'Bảng chấm công', defaultSubtitle: 'Theo dõi điểm danh, chấm công QR Kiosk, giờ làm việc và đơn nghỉ phép của nhân sự' };
  }
  if (pathname === '/payroll') {
    return { titleKey: 'header.payrollTitle', subtitleKey: 'header.payrollSubtitle', defaultTitle: 'Bảng lương & KPI', defaultSubtitle: 'Tính toán bảng lương, quản lý thưởng phạt KPI và thực hiện chi trả lương nhân sự' };
  }
  if (pathname === '/my-workspace') {
    return { titleKey: 'header.myWorkspaceTitle', subtitleKey: 'header.myWorkspaceSubtitle', defaultTitle: 'Không gian cá nhân', defaultSubtitle: 'Theo dõi hiệu suất KPI cá nhân, lịch sử chấm công và phiếu lương hàng tháng' };
  }
  if (pathname === '/helpdesk') {
    return { titleKey: 'header.helpdeskTitle', subtitleKey: 'header.helpdeskSubtitle', defaultTitle: 'Trung tâm Khiếu nại & Hỗ trợ', defaultSubtitle: 'Tiếp nhận, xử lý khiếu nại, hỗ trợ khách hàng và điều phối sự cố đa kênh' };
  }
  if (pathname === '/settings') {
    return { titleKey: 'header.settingsTitle', subtitleKey: 'header.settingsSubtitle', defaultTitle: 'Cài đặt hệ thống & Tùy chọn', defaultSubtitle: 'Cấu hình tham số nghiệp vụ toàn hệ sinh thái, giao diện sáng/tối và tùy biến ngôn ngữ' };
  }
  return { titleKey: 'header.dashboardTitle', subtitleKey: 'header.dashboardSubtitle', defaultTitle: 'Tổng quan hệ thống', defaultSubtitle: 'Bảng điều khiển và theo dõi hoạt động nghiệp vụ' };
};

export const DashboardLayout = () => {
  const location = useLocation();
  const { t, language, setLanguage, isEn } = useLanguage();
  const { theme, toggleTheme, isDark } = useTheme();
  const { user, role } = useAuth();

  const meta = getPageMetaKeys(location.pathname);
  const title = t(meta.titleKey, meta.defaultTitle);
  const subtitle = t(meta.subtitleKey, meta.defaultSubtitle);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className={styles.layout}>
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      <main className={clsx(styles.mainContent, isSidebarCollapsed && styles.collapsed)}>
        <header className={styles.header}>
          <div className={styles.headerRow}>
            <div className={styles.titleArea}>
              <h1 className={styles.title}>{title}</h1>
              <p className={styles.subtitle}>{subtitle}</p>
            </div>

            {/* Quick Controls Bar: Theme Toggle & Language Switcher & User Pill */}
            <div className={styles.quickControls}>
              {/* Language Switcher Segmented Button */}
              <div className={styles.langSegmented}>
                <button
                  type="button"
                  className={clsx(styles.langBtn, language === 'vi' && styles.activeLang)}
                  onClick={() => setLanguage('vi')}
                  title={isEn ? "Tiếng Việt (Vietnamese)" : "Tiếng Việt"}
                  aria-label="Tiếng Việt"
                >
                  <FlagIcon code="vi" size={15} />
                  <span className={styles.langText}>VI</span>
                </button>
                <button
                  type="button"
                  className={clsx(styles.langBtn, language === 'en' && styles.activeLang)}
                  onClick={() => setLanguage('en')}
                  title={isEn ? "English" : "Tiếng Anh (English)"}
                  aria-label="English"
                >
                  <FlagIcon code="en" size={15} />
                  <span className={styles.langText}>EN</span>
                </button>
              </div>

              {/* Theme Toggle Button */}
              <button
                type="button"
                className={clsx(styles.themeToggleBtn, isDark && styles.darkActive)}
                onClick={toggleTheme}
                title={isDark ? t('controls.themeLight', 'Giao diện Sáng') : t('controls.themeDark', 'Giao diện Tối')}
              >
                {isDark ? (
                  <>
                    <Sun size={16} className={styles.sunIcon} />
                    <span className={styles.themeLabel}>Light</span>
                  </>
                ) : (
                  <>
                    <Moon size={16} className={styles.moonIcon} />
                    <span className={styles.themeLabel}>Dark</span>
                  </>
                )}
              </button>

              {/* User Role Badge */}
              {role && (
                <div className={styles.userRoleBadge}>
                  <Shield size={13} className={styles.roleIcon} />
                  <span className={styles.roleText}>{role}</span>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  );
};
