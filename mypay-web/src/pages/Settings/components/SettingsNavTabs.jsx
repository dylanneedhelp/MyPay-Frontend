import React from 'react';
import { Wallet, Landmark, Percent, ShieldAlert, FileClock, Palette } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '../../../context/LanguageContext';
import styles from '../Settings.module.scss';

export const ALL_SETTINGS_TABS = [
  { id: 'PREFERENCES', key: 'settings.tabPreferences', defaultLabel: 'Giao diện & Ngôn ngữ', icon: Palette, forAllRoles: true },
  { id: 'WALLET', key: 'settings.tabWallet', defaultLabel: 'Hạn mức Ví & Giao dịch', icon: Wallet, forAllRoles: false },
  { id: 'LOAN', key: 'settings.tabLoan', defaultLabel: 'Hạn mức Tín dụng & Điểm vay', icon: Landmark, forAllRoles: false },
  { id: 'FEE_PENALTY', key: 'settings.tabFee', defaultLabel: 'Biểu phí & Phạt chậm trả', icon: Percent, forAllRoles: false },
  { id: 'FUND_ALERT', key: 'settings.tabFund', defaultLabel: 'Quỹ & Cảnh báo an toàn', icon: ShieldAlert, forAllRoles: false },
  { id: 'AUDIT_LOG', key: 'settings.tabAudit', defaultLabel: 'Nhật ký kiểm toán (Audit Trail)', icon: FileClock, forAllRoles: false }
];

export const SettingsNavTabs = ({ activeTab, onTabChange, modifiedTabsCount = {}, isAdmin = true }) => {
  const { t } = useLanguage();

  const visibleTabs = ALL_SETTINGS_TABS.filter((tab) => isAdmin || tab.forAllRoles);

  return (
    <div className={styles.tabsContainer}>
      {visibleTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const modifiedCount = modifiedTabsCount[tab.id] || 0;

        return (
          <button
            key={tab.id}
            type="button"
            className={clsx(styles.tabItem, isActive && styles.activeTab)}
            onClick={() => onTabChange(tab.id)}
          >
            <Icon size={18} className={styles.tabIcon} />
            <span className={styles.tabLabel}>{t(tab.key, tab.defaultLabel)}</span>
            {modifiedCount > 0 && (
              <span className={styles.tabModifiedBadge}>{modifiedCount}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
