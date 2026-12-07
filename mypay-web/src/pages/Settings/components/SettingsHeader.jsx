import React from 'react';
import { Save, RotateCcw, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '../../../components/Button/Button';
import { useLanguage } from '../../../context/LanguageContext';
import styles from '../Settings.module.scss';

export const SettingsHeader = ({
  hasPendingChanges,
  pendingChangesCount,
  onResetChanges,
  onOpenConfirmModal,
  saving,
  lastUpdated
}) => {
  const { isEn } = useLanguage();
  return (
    <div className={styles.settingsHeader}>
      <div className={styles.headerInfo}>
        <div className={styles.titleRow}>
          <div className={styles.badgeGroup}>
            <span className={styles.roleBadge}>
              <ShieldCheck size={14} />
              {isEn ? 'Super Administrator (ADMIN)' : 'Quản trị viên tối cao (ADMIN)'}
            </span>
            {hasPendingChanges ? (
              <span className={styles.pendingBadge}>
                <AlertTriangle size={14} />
                {isEn
                  ? `${pendingChangesCount} unsaved change${pendingChangesCount !== 1 ? 's' : ''}`
                  : `Có ${pendingChangesCount} thay đổi chưa lưu`}
              </span>
            ) : (
              <span className={styles.syncedBadge}>
                <CheckCircle2 size={14} />
                {isEn ? 'Config synced to Redis' : 'Cấu hình đồng bộ Redis'}
              </span>
            )}
          </div>
        </div>
        <p className={styles.headerDescription}>
          {isEn
            ? 'Configure operational parameters, wallet limits, credit loan ceilings, management fees and fund safety thresholds.'
            : 'Cấu hình tham số vận hành nghiệp vụ, hạn mức ví, trần vay tín dụng, biểu phí quản lý và ngưỡng an toàn Quỹ tài chính.'}
          {lastUpdated && <span className={styles.lastUpdatedText}> ({isEn ? 'Last updated' : 'Cập nhật lần cuối'}: {lastUpdated})</span>}
        </p>
      </div>

      <div className={styles.headerActions}>
        {hasPendingChanges && (
          <Button
            variant="outline"
            onClick={onResetChanges}
            disabled={saving}
            className={styles.resetBtn}
          >
            <RotateCcw size={16} />
            {isEn ? 'Discard Changes' : 'Hủy thay đổi'}
          </Button>
        )}
        <Button
          variant="primary"
          onClick={onOpenConfirmModal}
          disabled={!hasPendingChanges || saving}
          className={styles.saveBtn}
        >
          <Save size={16} />
          {saving ? (isEn ? 'Saving...' : 'Đang lưu...') : (isEn ? 'Save Configuration' : 'Lưu cấu hình')}
        </Button>
      </div>
    </div>
  );
};
