import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Search, RefreshCw, Eye, Lock, Unlock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Customer360Modal } from './Customer360Modal';
import { CustomerLockModal } from './CustomerLockModal';
import styles from './Customers.module.scss';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const Customers = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [kycFilter, setKycFilter] = useState('ALL');
  const [accountFilter, setAccountFilter] = useState('ALL');
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [customerToLock, setCustomerToLock] = useState(null);
  const { token, role } = useAuth();

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (kycFilter !== 'ALL') params.kycStatus = kycFilter;
      if (accountFilter !== 'ALL') params.accountStatus = accountFilter;

      const res = await api.get(API_ENDPOINTS.CUSTOMERS, { params });
      if (res.data?.data) {
        setCustomers(res.data.data);
      } else {
        setCustomers([]);
      }
    } catch (err) {
      console.error('Lỗi tải danh sách khách hàng:', err);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, kycFilter, accountFilter]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleToggleLock = (customer) => {
    setCustomerToLock(customer);
  };

  const renderKycBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return <span className={`${styles.badge} ${styles.kycAPPROVED}`}>{isEn ? 'Approved' : 'Đã duyệt'}</span>;
      case 'PENDING':
        return <span className={`${styles.badge} ${styles.kycPENDING}`}>{isEn ? 'Pending' : 'Chờ duyệt'}</span>;
      case 'REJECTED':
        return <span className={`${styles.badge} ${styles.kycREJECTED}`}>{isEn ? 'Rejected' : 'Bị từ chối'}</span>;
      default:
        return <span className={`${styles.badge} ${styles.kycUNVERIFIED}`}>{isEn ? 'Unverified' : 'Chưa nộp'}</span>;
    }
  };

  const renderAccountBadge = (c) => {
    const isLocked = Boolean(c.isLocked === true || c.locked === true || c.accountStatus === 'LOCKED' || c.accountStatus === 'BANNED');
    if (isLocked) {
      return <span className={`${styles.badge} ${styles.accountLOCKED}`}>{isEn ? 'Locked' : 'Bị khóa'}</span>;
    }
    if (c.accountStatus === 'PENDING') {
      return <span className={`${styles.badge} ${styles.accountPENDING}`}>{isEn ? 'Pending OTP' : 'Chờ kích hoạt'}</span>;
    }
    return <span className={`${styles.badge} ${styles.accountACTIVE}`}>{isEn ? 'Active' : 'Hoạt động'}</span>;
  };

  return (
    <div className={styles.customersPage}>
      <Card className={styles.tableCard}>
        {/* Header Filters & Search */}
        <div className={styles.cardHeader}>
          <div className={styles.searchAndFilters}>
            <div className={styles.searchBox}>
              <Search size={18} className={styles.searchIcon} />
              <input
                type="text"
                placeholder={isEn ? 'Search by name, email, phone, or account ID...' : 'Tìm theo tên, email, SĐT hoặc mã ID...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            <select
              value={kycFilter}
              onChange={(e) => setKycFilter(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="ALL">{isEn ? 'All eKYC Statuses' : 'Tất cả trạng thái KYC'}</option>
              <option value="APPROVED">{isEn ? 'eKYC Approved' : 'Đã duyệt eKYC'}</option>
              <option value="PENDING">{isEn ? 'eKYC Pending' : 'Chờ duyệt eKYC'}</option>
              <option value="REJECTED">{isEn ? 'eKYC Rejected' : 'Bị từ chối eKYC'}</option>
              <option value="UNVERIFIED">{isEn ? 'Unverified / No Docs' : 'Chưa nộp hồ sơ'}</option>
            </select>

            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="ALL">{isEn ? 'All Accounts' : 'Tất cả tài khoản'}</option>
              <option value="ACTIVE">{isEn ? 'Active Accounts' : 'Đang hoạt động'}</option>
              <option value="LOCKED">{isEn ? 'Locked Accounts' : 'Đang bị khóa'}</option>
              <option value="PENDING">{isEn ? 'Pending Activation' : 'Chờ kích hoạt OTP'}</option>
            </select>
          </div>

          <button className={styles.refreshBtn} onClick={fetchCustomers} disabled={loading} title={isEn ? 'Refresh' : 'Làm mới'}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
          </button>
        </div>

        {/* Table Content */}
        {loading ? (
          <div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className={styles.skeletonRow}>
                <div className={styles.skeletonCell} style={{ flex: 2 }}></div>
                <div className={styles.skeletonCell} style={{ flex: 2 }}></div>
                <div className={styles.skeletonCell}></div>
                <div className={styles.skeletonCell}></div>
                <div className={styles.skeletonCell}></div>
                <div className={styles.skeletonCell}></div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{isEn ? 'Customer' : 'Khách Hàng'}</th>
                  <th>{isEn ? 'Contact' : 'Liên Hệ'}</th>
                  <th>{isEn ? 'Citizen ID' : 'CCCD / CMND'}</th>
                  <th>{isEn ? 'eKYC Status' : 'Định Danh eKYC'}</th>
                  <th>{isEn ? 'Wallet Balance' : 'Số Dư Ví'}</th>
                  <th>{isEn ? 'Status' : 'Trạng Thái'}</th>
                  <th>{isEn ? 'Registered' : 'Ngày Đăng Ký'}</th>
                  <th>{isEn ? 'Actions' : 'Thao Tác'}</th>
                </tr>
              </thead>
              <tbody>
                {customers.length > 0 ? (
                  customers.map((c) => {
                    const isLocked = Boolean(
                      c.isLocked === true ||
                      c.locked === true ||
                      c.accountStatus === 'LOCKED' ||
                      c.accountStatus === 'BANNED'
                    );

                    return (
                      <tr key={c.accountId}>
                        <td>
                          <div className={styles.userCol}>
                            {c.avatar ? (
                              <img src={c.avatar} alt={c.fullName} className={styles.avatar} />
                            ) : (
                              <div className={styles.avatarPlaceholder}>
                                {c.fullName ? c.fullName.charAt(0).toUpperCase() : 'U'}
                              </div>
                            )}
                            <div className={styles.nameMeta}>
                              <div className={styles.fullName}>{c.fullName || (isEn ? 'Unspecified' : 'Chưa cập nhật')}</div>
                              <div className={styles.username}>@{c.username || 'unknown'}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '13px', fontWeight: 500 }}>{c.email || 'N/A'}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{c.phoneNumber || (isEn ? 'No phone' : 'Chưa có SĐT')}</div>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>
                            {c.idCardNumber || (isEn ? 'None' : 'Chưa có')}
                          </span>
                        </td>
                        <td>{renderKycBadge(c.kycStatus)}</td>
                        <td>
                          <strong style={{ color: '#10b981' }}>
                            ₫{Number(c.walletBalance || 0).toLocaleString()}
                          </strong>
                        </td>
                        <td>{renderAccountBadge(c)}</td>
                        <td>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>
                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN') : 'N/A'}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionBtns}>
                            <button
                              type="button"
                              className={styles.detailBtn}
                              onClick={() => setSelectedAccountId(c.accountId)}
                              title={isEn ? 'View Customer 360 profile' : 'Xem chi tiết Customer 360'}
                            >
                              <Eye size={14} />
                              <span>{isEn ? '360 Profile' : 'Hồ Sơ 360'}</span>
                            </button>

                            {role?.includes('ADMIN') && (
                              <button
                                type="button"
                                className={`${styles.lockBtn} ${isLocked ? styles.unlockAction : styles.lockAction}`}
                                onClick={() => handleToggleLock(c)}
                                disabled={customerToLock?.accountId === c.accountId}
                                title={isLocked ? (isEn ? 'Unlock account' : 'Mở khóa tài khoản') : (isEn ? 'Lock account' : 'Khóa tài khoản')}
                              >
                                {isLocked ? <Unlock size={14} /> : <Lock size={14} />}
                                <span>{isLocked ? (isEn ? 'Unlock' : 'Mở Khóa') : (isEn ? 'Lock' : 'Khóa')}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className={styles.emptyState}>
                      {isEn ? 'No customer records match your filter criteria.' : 'Không tìm thấy khách hàng nào phù hợp với điều kiện tìm kiếm.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Customer 360 Modal */}
      {selectedAccountId && (
        <Customer360Modal
          accountId={selectedAccountId}
          onClose={() => setSelectedAccountId(null)}
        />
      )}

      {/* Customer Lock / Unlock Confirmation Modal */}
      {customerToLock && (
        <CustomerLockModal
          customer={customerToLock}
          onClose={() => setCustomerToLock(null)}
          onSuccess={(newLocked) => {
            setCustomers((prev) =>
              prev.map((c) =>
                c.accountId === customerToLock.accountId
                  ? {
                      ...c,
                      isLocked: newLocked,
                      locked: newLocked,
                      accountStatus: newLocked ? 'LOCKED' : 'ACTIVE',
                    }
                  : c
              )
            );
            fetchCustomers();
          }}
        />
      )}
    </div>
  );
};
