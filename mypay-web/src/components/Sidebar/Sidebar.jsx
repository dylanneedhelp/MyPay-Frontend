import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  DollarSign,
  LogOut,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Users,
  UserCog,
  ChevronDown,
  Percent,
  ArrowLeftRight,
  CalendarCheck,
  Receipt,
  TrendingUp,
  LifeBuoy,
  Settings,
  Wallet,
  Landmark,
  ShieldAlert,
  FileClock,
  Palette
} from 'lucide-react';
import { Button } from '../Button/Button';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import styles from './Sidebar.module.scss';
import logoMypay from '../../assets/LOGOMYPAY3.jpg';

const getNavGroups = (role, t) => {
  const groups = [
    {
      title: t('nav.general', 'Chung'),
      items: [
        { name: t('nav.dashboard', 'Tổng quan'), path: '/', icon: <LayoutDashboard size={20} /> },
      ]
    }
  ];

  const opsItems = [];
  if (role.includes('APPRAISER')) {
    opsItems.push({ name: t('nav.ekyc', 'Thẩm định eKYC'), path: '/ekyc', icon: <UserCheck size={20} /> });
    opsItems.push({ name: t('nav.appraise', 'Thẩm định hồ sơ'), path: '/appraise', icon: <FileText size={20} /> });
  }
  if (role.includes('APPROVER')) {
    opsItems.push({ name: t('nav.approve', 'Phê duyệt'), path: '/approve', icon: <CheckSquare size={20} /> });
  }
  if (role.includes('ACCOUNTANT')) {
    opsItems.push({ name: t('nav.disburse', 'Giải ngân'), path: '/disburse', icon: <DollarSign size={20} /> });
    opsItems.push({ name: t('nav.transactions', 'Sổ cái dòng tiền'), path: '/transactions', icon: <ArrowLeftRight size={20} /> });
  }
  if (!role.includes('ADMIN') && (role.includes('APPRAISER') || role.includes('APPROVER') || role.includes('ACCOUNTANT'))) {
    opsItems.push({ name: t('nav.helpdesk', 'Khiếu nại & Hỗ trợ'), path: '/helpdesk', icon: <LifeBuoy size={20} /> });
  }

  if (opsItems.length > 0) {
    groups.push({ title: t('nav.operations', 'Nghiệp vụ'), items: opsItems });
  }

  // Nhóm Cá nhân / Hiệu suất & Cài đặt giao diện của tôi (cho nhân viên nghiệp vụ & kế toán)
  const personalItems = [];
  if (role.includes('APPRAISER') || role.includes('APPROVER') || role.includes('ACCOUNTANT')) {
    personalItems.push({ name: t('nav.myWorkspace', 'Hiệu suất & Thu nhập'), path: '/my-workspace', icon: <TrendingUp size={20} /> });
    personalItems.push({ name: t('nav.preferences', 'Giao diện & Ngôn ngữ'), path: '/settings?tab=preferences', icon: <Palette size={20} /> });
  }
  if (personalItems.length > 0) {
    groups.push({ title: t('nav.personal', 'Cá nhân'), items: personalItems });
  }

  // Nhóm Quản trị Nhân sự & Lương (chỉ ADMIN và ACCOUNTANT được xem toàn công ty)
  const hrmItems = [];
  if (role.includes('ADMIN') || role.includes('ACCOUNTANT')) {
    hrmItems.push({ name: t('nav.attendance', 'Bảng Chấm công'), path: '/attendance', icon: <CalendarCheck size={20} /> });
    hrmItems.push({ name: t('nav.payroll', 'Bảng Lương & KPI'), path: '/payroll', icon: <Receipt size={20} /> });
  }
  if (hrmItems.length > 0) {
    groups.push({ title: t('nav.hrm', 'Quản trị Lương & Công'), items: hrmItems });
  }

  const adminItems = [];
  if (role.includes('ADMIN')) {
    adminItems.push({
      name: t('nav.userManagement', 'Quản lý người dùng'),
      id: 'user-management',
      icon: <Users size={20} />,
      subItems: [
        { name: t('nav.customers', 'Khách hàng'), path: '/customers', icon: <UserCheck size={18} /> },
        { name: t('nav.employees', 'Nhân viên'), path: '/employees', icon: <UserCog size={18} /> }
      ]
    });
    adminItems.push({ name: t('nav.interestRates', 'Gói Lãi suất'), path: '/interest-rates', icon: <Percent size={20} /> });
    adminItems.push({ name: t('nav.transactions', 'Sổ cái dòng tiền'), path: '/transactions', icon: <ArrowLeftRight size={20} /> });
    adminItems.push({ name: t('nav.helpdesk', 'Trung tâm Khiếu nại'), path: '/helpdesk', icon: <LifeBuoy size={20} /> });
    adminItems.push({
      name: t('nav.systemSettings', 'Cài đặt hệ thống'),
      id: 'system-settings',
      icon: <Settings size={20} />,
      subItems: [
        { name: t('nav.preferences', 'Giao diện & Ngôn ngữ'), path: '/settings?tab=preferences', icon: <Palette size={18} /> },
        { name: t('settings.tabWallet', 'Hạn mức ví & GD'), path: '/settings?tab=wallet', icon: <Wallet size={18} /> },
        { name: t('settings.tabLoan', 'Hạn mức tín dụng & vay'), path: '/settings?tab=loan', icon: <Landmark size={18} /> },
        { name: t('settings.tabFee', 'Biểu phí & phạt'), path: '/settings?tab=fee', icon: <Percent size={18} /> },
        { name: t('settings.tabFund', 'Quỹ & cảnh báo'), path: '/settings?tab=fund', icon: <ShieldAlert size={18} /> },
        { name: t('settings.tabAudit', 'Nhật ký kiểm toán'), path: '/settings?tab=audit', icon: <FileClock size={18} /> }
      ]
    });
  }

  if (adminItems.length > 0) {
    groups.push({ title: t('nav.admin', 'Quản trị'), items: adminItems });
  }

  return groups;
};

export const Sidebar = ({ isCollapsed, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { role, logout } = useAuth();
  const { t } = useLanguage();
  const navGroups = getNavGroups(role || '', t);

  // Trạng thái mở/đóng của menu có submenu
  const [openSubmenus, setOpenSubmenus] = useState({
    'user-management': true,
    'system-settings': true
  });

  // Tự động mở submenu nếu đường dẫn hiện tại khớp với submenu item
  useEffect(() => {
    navGroups.forEach(group => {
      group.items.forEach(item => {
        if (item.subItems) {
          const isSubActive = item.subItems.some(sub => location.pathname === sub.path.split('?')[0]);
          if (isSubActive) {
            setOpenSubmenus(prev => ({ ...prev, [item.id]: true }));
          }
        }
      });
    });
  }, [location.pathname]);

  const toggleSubmenu = (menuId) => {
    if (isCollapsed && onToggle) {
      onToggle(); // Nếu đang thu nhỏ mà bấm vào, mở rộng sidebar
    }
    setOpenSubmenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId]
    }));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={clsx(styles.sidebar, isCollapsed && styles.collapsed)}>
      <div className={styles.logo}>
        <img src={logoMypay} alt="logo" className={styles.logoMypay} />
        {!isCollapsed && <span className={styles.logoText}>mypay</span>}
      </div>

      <nav className={styles.nav}>
        {navGroups.map((group, index) => (
          <div key={index} className={styles.navGroup}>
            {!isCollapsed && <div className={styles.groupTitle}>{group.title}</div>}
            {isCollapsed && <div className={styles.groupDivider}></div>}
            {group.items.map((item) => {
              // Trường hợp mục có Submenu (vd: Quản lý người dùng)
              if (item.subItems && item.subItems.length > 0) {
                const isSubActive = item.subItems.some(sub => {
                  const [subPath] = sub.path.split('?');
                  return location.pathname === subPath;
                });
                const isOpen = !!openSubmenus[item.id];

                return (
                  <div key={item.id} className={styles.submenuWrapper}>
                    <button
                      type="button"
                      className={clsx(
                        styles.navItem,
                        styles.submenuHeader,
                        isSubActive && styles.parentActive
                      )}
                      onClick={() => toggleSubmenu(item.id)}
                      title={isCollapsed ? item.name : undefined}
                    >
                      <span className={styles.iconWrapper}>{item.icon}</span>
                      {!isCollapsed && (
                        <>
                          <span className={styles.navText}>{item.name}</span>
                          <span className={clsx(styles.chevronIcon, isOpen && styles.rotated)}>
                            <ChevronDown size={16} />
                          </span>
                        </>
                      )}
                    </button>

                    {/* Danh sách sub-items có hiệu ứng trượt đổ xuống / cuộn lên mượt mà */}
                    {!isCollapsed && (
                      <div className={clsx(styles.submenuCollapse, isOpen && styles.open)}>
                        <div className={styles.submenuInner}>
                          <div className={styles.submenuList}>
                            {item.subItems.map((sub) => {
                              const [subPath, subQuery] = sub.path.split('?');
                              const isPathMatch = location.pathname === subPath;
                              let isSubItemActive = false;
                              if (isPathMatch) {
                                if (!subQuery) {
                                  const currentTab = new URLSearchParams(location.search).get('tab');
                                  isSubItemActive = !currentTab;
                                } else {
                                  const targetTab = new URLSearchParams('?' + subQuery).get('tab');
                                  const currentTab = new URLSearchParams(location.search).get('tab');
                                  isSubItemActive = targetTab === currentTab;
                                }
                              }

                              return (
                                <NavLink
                                  key={sub.path}
                                  to={sub.path}
                                  className={() => clsx(styles.subNavItem, isSubItemActive && styles.active)}
                                >
                                  <span className={styles.subIconWrapper}>{sub.icon}</span>
                                  <span className={styles.subItemText}>{sub.name}</span>
                                </NavLink>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              // Trường hợp mục bình thường không có submenu
              const [itemPath, itemQuery] = item.path.split('?');
              const isPathMatch = location.pathname === itemPath;
              let isItemActive = false;
              if (isPathMatch) {
                if (!itemQuery) {
                  const currentTab = new URLSearchParams(location.search).get('tab');
                  isItemActive = !currentTab;
                } else {
                  const targetTab = new URLSearchParams('?' + itemQuery).get('tab');
                  const currentTab = new URLSearchParams(location.search).get('tab');
                  isItemActive = targetTab === currentTab;
                }
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={() => clsx(styles.navItem, isItemActive && styles.active)}
                  title={isCollapsed ? item.name : undefined}
                >
                  <span className={styles.iconWrapper}>{item.icon}</span>
                  {!isCollapsed && <span className={styles.navText}>{item.name}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className={styles.footer}>
        <Button
          variant="ghost"
          className={styles.logoutBtn}
          onClick={handleLogout}
          title={isCollapsed ? t('nav.logout', 'Đăng xuất') : undefined}
        >
          <span className={styles.iconWrapper}><LogOut size={20} /></span>
          {!isCollapsed && <span>{t('nav.logout', 'Đăng xuất')}</span>}
        </Button>
      </div>

      <button className={styles.toggleBtn} onClick={onToggle} aria-label="Toggle Sidebar">
        {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  );
};
