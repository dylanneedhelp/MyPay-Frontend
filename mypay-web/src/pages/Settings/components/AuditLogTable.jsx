import React from 'react';
import { Card } from '../../../components/Card/Card';
import { Search, RotateCcw, ChevronLeft, ChevronRight, FileClock, ArrowRight, Shield } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import styles from '../Settings.module.scss';

export const AuditLogTable = ({
  logs,
  loading,
  filter,
  onFilterChange,
  pagination,
  onPageChange,
  onRefresh
}) => {
  const { isEn, t } = useLanguage();

  const getActionBadgeClass = (action) => {
    switch (action) {
      case 'UPDATE_SYSTEM_SETTING':
        return styles.actionUpdate;
      case 'LOCK_CUSTOMER':
        return styles.actionLock;
      case 'UNLOCK_CUSTOMER':
        return styles.actionUnlock;
      case 'INIT_SYSTEM_SETTINGS':
        return styles.actionInit;
      default:
        return styles.actionDefault;
    }
  };

  const getActionName = (action) => {
    switch (action) {
      case 'UPDATE_SYSTEM_SETTING':
        return isEn ? 'Update Setting' : 'Cập nhật Cấu hình';
      case 'LOCK_CUSTOMER':
        return isEn ? 'Lock Customer' : 'Khóa Khách Hàng';
      case 'UNLOCK_CUSTOMER':
        return isEn ? 'Unlock Customer' : 'Mở Khóa Khách Hàng';
      case 'INIT_SYSTEM_SETTINGS':
        return isEn ? 'Initialize Params' : 'Khởi Tạo Tham Số';
      default:
        return action;
    }
  };

  const formatDateTime = (dtStr) => {
    if (!dtStr) return '---';
    try {
      const d = new Date(dtStr);
      return d.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return dtStr;
    }
  };

  return (
    <Card className={styles.auditLogCard}>
      {/* Toolbar */}
      <div className={styles.auditToolbar}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            placeholder={isEn ? 'Search by parameter key, admin name, or reason...' : 'Tìm kiếm theo mã tham số, quản trị viên hoặc lý do...'}
            value={filter.keyword || ''}
            onChange={(e) => onFilterChange('keyword', e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div className={styles.filterGroup}>
          <select
            value={filter.action || 'ALL'}
            onChange={(e) => onFilterChange('action', e.target.value)}
            className={styles.selectFilter}
          >
            <option value="ALL">{isEn ? 'All Actions' : 'Tất cả hành động'}</option>
            <option value="UPDATE_SYSTEM_SETTING">{isEn ? 'Update setting' : 'Cập nhật cấu hình'}</option>
            <option value="LOCK_CUSTOMER">{isEn ? 'Lock account' : 'Khóa tài khoản'}</option>
            <option value="UNLOCK_CUSTOMER">{isEn ? 'Unlock account' : 'Mở khóa tài khoản'}</option>
            <option value="INIT_SYSTEM_SETTINGS">{isEn ? 'Initialize settings' : 'Khởi tạo tham số'}</option>
          </select>

          <button
            type="button"
            className={styles.refreshBtn}
            onClick={onRefresh}
            title={isEn ? 'Refresh logs' : 'Tải lại nhật ký'}
            disabled={loading}
          >
            <RotateCcw size={16} className={loading ? styles.spinning : ''} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className={styles.tableResponsive}>
        <table className={styles.auditTable}>
          <thead>
            <tr>
              <th>{isEn ? 'Time' : 'Thời gian'}</th>
              <th>{isEn ? 'Performed By' : 'Người thực hiện'}</th>
              <th>{isEn ? 'Action' : 'Hành động'}</th>
              <th>{isEn ? 'Target' : 'Mục tác động'}</th>
              <th>{isEn ? 'Value Change (Old ➔ New)' : 'Biến động giá trị (Old ➔ New)'}</th>
              <th>{isEn ? 'Audit Reason' : 'Lý do kiểm toán'}</th>
              <th>{isEn ? 'IP Address' : 'Địa chỉ IP'}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className={styles.emptyCell}>
                  <div className={styles.loadingWrapper}>
                    <div className={styles.spinner} />
                    <span>{isEn ? 'Loading audit logs...' : 'Đang nạp nhật ký kiểm toán...'}</span>
                  </div>
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="7" className={styles.emptyCell}>
                  <FileClock size={36} className={styles.emptyIcon} />
                  <p>{isEn ? 'No audit log records match the current filter.' : 'Chưa có bản ghi nhật ký kiểm toán nào phù hợp với bộ lọc.'}</p>
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className={styles.timeCell}>{formatDateTime(log.createdAt)}</td>
                  <td>
                    <div className={styles.actorCell}>
                      <span className={styles.actorName}>{log.actorUsername}</span>
                      <span className={styles.roleTag}>
                        <Shield size={11} />
                        {log.actorRole}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`${styles.actionBadge} ${getActionBadgeClass(log.action)}`}>
                      {getActionName(log.action)}
                    </span>
                  </td>
                  <td>
                    <div className={styles.targetCell}>
                      <span className={styles.targetKey}>{log.targetKey || log.targetEntity}</span>
                      <span className={styles.targetEntity}>{log.targetEntity}</span>
                    </div>
                  </td>
                  <td>
                    <div className={styles.diffCell}>
                      <span className={styles.oldVal}>{log.oldValue || (isEn ? 'Empty' : 'Trống')}</span>
                      <ArrowRight size={13} className={styles.diffArrow} />
                      <span className={styles.newVal}>{log.newValue || (isEn ? 'Empty' : 'Trống')}</span>
                    </div>
                  </td>
                  <td className={styles.reasonCell} title={log.reason}>
                    {log.reason || '---'}
                  </td>
                  <td className={styles.ipCell}>{log.ipAddress || '127.0.0.1'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className={styles.paginationFooter}>
        <span className={styles.pageInfo}>
          {isEn ? 'Page' : 'Trang'} {pagination.currentPage + 1} / {Math.max(1, pagination.totalPages)} ({pagination.totalElements} {isEn ? 'records' : 'bản ghi'})
        </span>
        <div className={styles.pageActions}>
          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => onPageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage <= 0 || loading}
          >
            <ChevronLeft size={16} />
            {isEn ? 'Prev' : 'Trước'}
          </button>
          <button
            type="button"
            className={styles.pageBtn}
            onClick={() => onPageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage >= pagination.totalPages - 1 || loading}
          >
            {isEn ? 'Next' : 'Sau'}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </Card>
  );
};
