import React from 'react';
import { Sun, Moon, Globe, Check, Palette, Monitor } from 'lucide-react';
import clsx from 'clsx';
import { FlagIcon } from '../../../components/FlagIcon/FlagIcon';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';
import styles from './PreferencesSettingsCard.module.scss';

export const PreferencesSettingsCard = () => {
  const { theme, setTheme, toggleTheme, isDark } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className={styles.container}>
      {/* 1. Card Header */}
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <div className={styles.iconWrapper}>
            <Palette size={20} />
          </div>
          <div>
            <h3>{t('settings.appearanceTitle', 'Tùy chỉnh Giao diện')}</h3>
            <p className={styles.subtitle}>
              {t('settings.appearanceDesc', 'Lựa chọn tông màu hiển thị phù hợp với môi trường làm việc của bạn.')}
            </p>
          </div>
        </div>
        <div className={styles.immediateBadge}>
          <span className={styles.liveDot} />
          <span>{t('settings.appliedImmediately', 'Áp dụng tức thì, lưu trên trình duyệt của bạn.')}</span>
        </div>
      </div>

      {/* 2. Theme Selection Options */}
      <div className={styles.optionsGrid}>
        {/* Light Theme Card */}
        <div
          className={clsx(styles.themeCard, !isDark && styles.selectedTheme)}
          onClick={() => setTheme('light')}
          role="button"
          tabIndex={0}
        >
          <div className={styles.previewLight}>
            <div className={styles.miniSidebar} />
            <div className={styles.miniContent}>
              <div className={styles.miniHeader}>
                <div className={styles.miniText} />
                <div className={styles.miniPill} />
              </div>
              <div className={styles.miniRow}>
                <div className={styles.miniBox} />
                <div className={styles.miniBox} />
              </div>
            </div>
          </div>

          <div className={styles.themeInfo}>
            <div className={styles.nameRow}>
              <div className={styles.iconText}>
                <Sun size={18} className={styles.sunIcon} />
                <span className={styles.themeName}>{t('controls.themeLight', 'Giao diện Sáng')}</span>
              </div>
              {!isDark && (
                <span className={styles.activeCheck}>
                  <Check size={14} /> {t('settings.activeBadge', 'Đang kích hoạt')}
                </span>
              )}
            </div>
            <p className={styles.themeDesc}>
              {t('settings.themeLightDesc', 'Tươi sáng, rõ ràng với phong cách giấy in monochrome và điểm nhấn Voltage Lime.')}
            </p>
          </div>
        </div>

        {/* Dark Theme Card */}
        <div
          className={clsx(styles.themeCard, isDark && styles.selectedTheme)}
          onClick={() => setTheme('dark')}
          role="button"
          tabIndex={0}
        >
          <div className={styles.previewDark}>
            <div className={styles.miniSidebarDark} />
            <div className={styles.miniContentDark}>
              <div className={styles.miniHeaderDark}>
                <div className={styles.miniTextDark} />
                <div className={styles.miniPillDark} />
              </div>
              <div className={styles.miniRowDark}>
                <div className={styles.miniBoxDark} />
                <div className={styles.miniBoxDark} />
              </div>
            </div>
          </div>

          <div className={styles.themeInfo}>
            <div className={styles.nameRow}>
              <div className={styles.iconText}>
                <Moon size={18} className={styles.moonIcon} />
                <span className={styles.themeName}>{t('controls.themeDark', 'Giao diện Tối')}</span>
              </div>
              {isDark && (
                <span className={styles.activeCheck}>
                  <Check size={14} /> {t('settings.activeBadge', 'Đang kích hoạt')}
                </span>
              )}
            </div>
            <p className={styles.themeDesc}>
              {t('settings.themeDarkDesc', 'Dịu mắt, độ tương phản cao, tối ưu khi làm việc vào ban đêm hoặc môi trường ánh sáng yếu.')}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.divider} />

      {/* 3. Language Selection Section */}
      <div className={styles.cardHeader}>
        <div className={styles.titleGroup}>
          <div className={styles.iconWrapper}>
            <Globe size={20} />
          </div>
          <div>
            <h3>{t('settings.languageTitle', 'Tùy chỉnh Ngôn ngữ')}</h3>
            <p className={styles.subtitle}>
              {t('settings.languageDesc', 'Lựa chọn ngôn ngữ hiển thị trên toàn bộ giao diện quản trị.')}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.languageGrid}>
        {/* Vietnamese */}
        <div
          className={clsx(styles.langCard, language === 'vi' && styles.selectedLang)}
          onClick={() => setLanguage('vi')}
          role="button"
          tabIndex={0}
        >
          <div className={styles.flagBadge}>
            <FlagIcon code="vi" size={32} />
          </div>
          <div className={styles.langContent}>
            <div className={styles.langHeader}>
              <span className={styles.langName}>Tiếng Việt</span>
              <span className={styles.langTag}>vi-VN</span>
              {language === 'vi' && (
                <span className={styles.activePill}>
                  <Check size={12} /> {t('settings.activeBadge', 'Đang kích hoạt')}
                </span>
              )}
            </div>
            <p className={styles.langDesc}>
              {t('settings.languageViDesc', 'Giao diện Tiếng Việt chuẩn nghiệp vụ tài chính, ngân hàng và kế toán.')}
            </p>
          </div>
        </div>

        {/* English */}
        <div
          className={clsx(styles.langCard, language === 'en' && styles.selectedLang)}
          onClick={() => setLanguage('en')}
          role="button"
          tabIndex={0}
        >
          <div className={styles.flagBadge}>
            <FlagIcon code="en" size={32} />
          </div>
          <div className={styles.langContent}>
            <div className={styles.langHeader}>
              <span className={styles.langName}>English</span>
              <span className={styles.langTag}>en-US</span>
              {language === 'en' && (
                <span className={styles.activePill}>
                  <Check size={12} /> {t('settings.activeBadge', 'Đang kích hoạt')}
                </span>
              )}
            </div>
            <p className={styles.langDesc}>
              {t('settings.languageEnDesc', 'English fintech standard terms, suitable for global operations.')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
