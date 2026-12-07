import React, { useState, useEffect } from 'react';
import { X, User, ShieldCheck, Wallet, FileText } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import styles from './Customer360Modal.module.scss';

export const Customer360Modal = ({ accountId, onClose }) => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const isEn = language === 'en';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchCustomer360 = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(API_ENDPOINTS.CUSTOMER_360(accountId));
        if (res.data?.data) {
          setData(res.data.data);
        } else {
          setError(isEn ? 'Customer dossier not found.' : 'Không tìm thấy thông tin khách hàng.');
        }
      } catch (err) {
        console.error('Lỗi tải Customer 360:', err);
        setError(err.response?.data?.message || (isEn ? 'An error occurred while loading Customer 360 dossier.' : 'Có lỗi xảy ra khi tải dữ liệu 360.'));
      } finally {
        setLoading(false);
      }
    };

    if (accountId) {
      fetchCustomer360();
    }
  }, [accountId, isEn]);

  if (loading) {
    return (
      <div className={styles.modalOverlay} onClick={onClose}>
        <div className={`${styles.modalContent} ${styles.stateModal}`} onClick={(e) => e.stopPropagation()}>
          <p className={styles.loadingText}>{isEn ? 'Loading comprehensive Customer 360 dossier...' : 'Đang tải hồ sơ toàn diện Customer 360...'}</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={styles.modalOverlay} onClick={onClose}>
        <div className={`${styles.modalContent} ${styles.stateModal}`} onClick={(e) => e.stopPropagation()}>
          <p className={styles.errorText}>{error || (isEn ? 'Unknown error occurred' : 'Lỗi không xác định')}</p>
          <button className={styles.closeActionBtn} onClick={onClose}>{isEn ? 'Close' : 'Đóng'}</button>
        </div>
      </div>
    );
  }

  const { account, profile, loans, totalLoans, totalDisbursed, totalOutstanding, worstDebtGroup } = data;
  const fullName = profile?.fullName || account?.fullName || account?.username || (isEn ? 'Customer' : 'Khách hàng');
  const avatar = account?.avatar || profile?.avatarUrl;

  const renderKycBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return <span className={`${styles.badge} ${styles.badgeSuccess}`}>{isEn ? 'Approved' : 'Đã duyệt'}</span>;
      case 'PENDING':
        return <span className={`${styles.badge} ${styles.badgeWarning}`}>{isEn ? 'Pending' : 'Chờ duyệt'}</span>;
      case 'REJECTED':
        return <span className={`${styles.badge} ${styles.badgeDanger}`}>{isEn ? 'Rejected' : 'Bị từ chối'}</span>;
      default:
        return <span className={`${styles.badge} ${styles.badgeNeutral}`}>{isEn ? 'Not Submitted' : 'Chưa nộp'}</span>;
    }
  };

  const renderAccountBadge = (isLocked, status) => {
    if (isLocked || status === 'LOCKED' || status === 'BANNED') {
      return <span className={`${styles.badge} ${styles.badgeDanger}`}>{isEn ? 'Locked' : 'Đang khóa'}</span>;
    }
    return <span className={`${styles.badge} ${styles.badgeSuccess}`}>{isEn ? 'Active' : 'Hoạt động'}</span>;
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerProfile}>
            {avatar ? (
              <img src={avatar} alt={fullName} className={styles.avatar} />
            ) : (
              <div className={styles.avatarPlaceholder}>
                {fullName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className={styles.titleInfo}>
              <h2>{fullName}</h2>
              <div className={styles.meta}>
                <span>Username: <strong>@{account?.username || profile?.phoneNumber || 'N/A'}</strong></span>
                <span>{isEn ? 'ID:' : 'Mã:'} <strong>{accountId.substring(0, 8)}...</strong></span>
                {renderAccountBadge(account?.isLocked, account?.status)}
              </div>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title={isEn ? 'Close' : 'Đóng'}>
            <X size={20} />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className={styles.tabsHeader}>
          <button
            className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.active : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <User size={16} /> {isEn ? 'Overview' : 'Tổng Quan'}
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'kyc' ? styles.active : ''}`}
            onClick={() => setActiveTab('kyc')}
          >
            <ShieldCheck size={16} /> {isEn ? 'eKYC Identity' : 'Định Danh eKYC'}
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'wallet' ? styles.active : ''}`}
            onClick={() => setActiveTab('wallet')}
          >
            <Wallet size={16} /> {isEn ? 'Wallet & Bank' : 'Ví & Ngân Hàng'}
          </button>
          <button
            className={`${styles.tabBtn} ${activeTab === 'loans' ? styles.active : ''}`}
            onClick={() => setActiveTab('loans')}
          >
            <FileText size={16} /> {isEn ? `Loan History (${totalLoans || 0})` : `Lịch Sử Vay (${totalLoans || 0})`}
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div>
              {/* Financial KPI chips */}
              <div className={styles.kpiGrid}>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiLabel}>{isEn ? 'Current Wallet Balance' : 'Số dư ví hiện tại'}</div>
                  <div className={styles.kpiValue} style={{ color: '#10b981' }}>
                    ₫{Number(profile?.walletBalance || 0).toLocaleString()}
                  </div>
                </div>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiLabel}>{isEn ? 'Total Outstanding Debt' : 'Tổng dư nợ đang vay'}</div>
                  <div className={styles.kpiValue} style={{ color: totalOutstanding > 0 ? '#ef4444' : (isDark ? '#f4f5f8' : '#0f172a') }}>
                    ₫{Number(totalOutstanding || 0).toLocaleString()}
                  </div>
                </div>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiLabel}>{isEn ? 'Total Capital Disbursed' : 'Tổng đã giải ngân'}</div>
                  <div className={styles.kpiValue}>
                    ₫{Number(totalDisbursed || 0).toLocaleString()}
                  </div>
                </div>
                <div className={styles.kpiCard}>
                  <div className={styles.kpiLabel}>{isEn ? 'Highest Risk Debt Group' : 'Nhóm nợ rủi ro cao nhất'}</div>
                  <div className={styles.kpiValue}>
                    {isEn ? `Group ${worstDebtGroup || 1}` : `Nhóm ${worstDebtGroup || 1}`}
                  </div>
                </div>
              </div>

              {/* Account summary info */}
              <div className={styles.section}>
                <h3>{isEn ? 'System Account Information' : 'Thông tin tài khoản hệ thống'}</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Username' : 'Tên đăng nhập (Username)'}</div>
                    <div className={styles.value}>
                      <strong style={{ color: isDark ? '#f4f5f8' : '#0f172a' }}>@{account?.username || (isEn ? 'Not set' : 'Chưa cập nhật')}</strong>
                    </div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>Email</div>
                    <div className={styles.value}>{account?.email || (isEn ? 'Not set' : 'Chưa cập nhật')}</div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Phone Number' : 'Số điện thoại'}</div>
                    <div className={styles.value}>{profile?.phoneNumber || (isEn ? 'None' : 'Chưa có')}</div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Member Since' : 'Ngày tham gia'}</div>
                    <div className={styles.value}>
                      {account?.createdAt ? new Date(account.createdAt).toLocaleString(isEn ? 'en-US' : 'vi-VN') : 'N/A'}
                    </div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'eKYC Status' : 'Trạng thái eKYC'}</div>
                    <div className={styles.value}>{renderKycBadge(profile?.statusKycPrf)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: KYC Details */}
          {activeTab === 'kyc' && (
            <div>
              <div className={styles.section}>
                <h3>
                  {isEn ? 'Personal Digital Identity Dossier' : 'Hồ sơ định danh cá nhân'}
                  {renderKycBadge(profile?.statusKycPrf)}
                </h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'National ID (CCCD/CMND)' : 'Số CCCD / CMND'}</div>
                    <div className={styles.value}><strong>{profile?.idCardNumberKycPrf || (isEn ? 'Unverified' : 'Chưa định danh')}</strong></div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Date of Birth' : 'Ngày sinh'}</div>
                    <div className={styles.value}>{profile?.dob || 'N/A'}</div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Gender' : 'Giới tính'}</div>
                    <div className={styles.value}>{profile?.gender || 'N/A'}</div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Permanent Address' : 'Địa chỉ thường trú'}</div>
                    <div className={styles.value}>{profile?.address || 'N/A'}</div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Verification Time' : 'Thời điểm xác minh'}</div>
                    <div className={styles.value}>
                      {profile?.verifiedAtKycPrf ? new Date(profile.verifiedAtKycPrf).toLocaleString(isEn ? 'en-US' : 'vi-VN') : (isEn ? 'Pending' : 'Chưa duyệt')}
                    </div>
                  </div>
                  {profile?.rejectionReasonKycPrf && (
                    <div className={styles.infoItem} style={{ gridColumn: 'span 2' }}>
                      <div className={styles.label}>{isEn ? 'Rejection Reason' : 'Lý do từ chối'}</div>
                      <div className={styles.value} style={{ color: '#ef4444' }}>
                        {profile.rejectionReasonKycPrf}
                      </div>
                    </div>
                  )}
                </div>

                {/* KYC Photos & Video */}
                {(profile?.frontImageUrlKycPrf || profile?.backImageUrlKycPrf || profile?.faceVideoUrlKycPrf) && (
                  <div className={styles.kycMediaGrid}>
                    {profile.frontImageUrlKycPrf && (
                      <div className={styles.mediaCard}>
                        <h4>{isEn ? 'Front ID Card' : 'CCCD Mặt Trước'}</h4>
                        <a href={profile.frontImageUrlKycPrf} target="_blank" rel="noreferrer">
                          <img src={profile.frontImageUrlKycPrf} alt={isEn ? 'Front ID' : 'CCCD Trước'} />
                        </a>
                      </div>
                    )}
                    {profile.backImageUrlKycPrf && (
                      <div className={styles.mediaCard}>
                        <h4>{isEn ? 'Back ID Card' : 'CCCD Mặt Sau'}</h4>
                        <a href={profile.backImageUrlKycPrf} target="_blank" rel="noreferrer">
                          <img src={profile.backImageUrlKycPrf} alt={isEn ? 'Back ID' : 'CCCD Sau'} />
                        </a>
                      </div>
                    )}
                    {profile.faceVideoUrlKycPrf && (
                      <div className={styles.mediaCard}>
                        <h4>{isEn ? 'Liveness Facial Video' : 'Video Nhận Diện Khuôn Mặt'}</h4>
                        <video src={profile.faceVideoUrlKycPrf} controls />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Wallet & Banks */}
          {activeTab === 'wallet' && (
            <div>
              <div className={styles.section}>
                <h3>{isEn ? 'MyPay Digital Wallet Details' : 'Thông tin Ví Điện Tử MyPay'}</h3>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Wallet ID' : 'Mã Ví (Wallet ID)'}</div>
                    <div className={styles.value}>{profile?.walletId || (isEn ? 'Wallet not initialized' : 'Chưa mở ví')}</div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Wallet Tier' : 'Hạng Ví'}</div>
                    <div className={styles.value}><strong>{profile?.walletTier || 'STANDARD'}</strong></div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Available Balance' : 'Số dư khả dụng'}</div>
                    <div className={styles.value} style={{ color: '#10b981', fontSize: '18px', fontWeight: 700 }}>
                      ₫{Number(profile?.walletBalance || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className={styles.infoItem}>
                    <div className={styles.label}>{isEn ? 'Frozen / Locked Balance' : 'Số dư phong tỏa'}</div>
                    <div className={styles.value}>
                      ₫{Number(profile?.walletFrozenBalance || 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <h3>{isEn ? `Linked Bank Accounts (${profile?.linkedBankAccounts?.length || 0})` : `Tài khoản ngân hàng liên kết (${profile?.linkedBankAccounts?.length || 0})`}</h3>
                {profile?.linkedBankAccounts && profile.linkedBankAccounts.length > 0 ? (
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>{isEn ? 'Bank' : 'Ngân hàng'}</th>
                        <th>{isEn ? 'Account Number' : 'Số tài khoản'}</th>
                        <th>{isEn ? 'Account Name' : 'Tên chủ thẻ'}</th>
                        <th>{isEn ? 'Primary' : 'Chính'}</th>
                        <th>{isEn ? 'Linked Date' : 'Ngày liên kết'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.linkedBankAccounts.map(b => (
                        <tr key={b.linkBankAccountId}>
                          <td><strong>{b.linkBankAccountBankCode}</strong></td>
                          <td>{b.linkBankAccountAccountNumber}</td>
                          <td>{b.linkBankAccountAccountName}</td>
                          <td>
                            {b.linkBankAccountIsPrimary ? (
                              <span className={`${styles.badge} ${styles.badgeSuccess}`}>{isEn ? 'Default' : 'Mặc định'}</span>
                            ) : '-'}
                          </td>
                          <td>
                            {b.linkBankAccountLinkedAt ? new Date(b.linkBankAccountLinkedAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN') : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ color: isDark ? '#9ba1b0' : '#64748b', fontSize: '13px', margin: 0 }}>
                    {isEn ? 'Customer has not linked any bank accounts yet.' : 'Khách hàng chưa liên kết tài khoản ngân hàng nào.'}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Loans */}
          {activeTab === 'loans' && (
            <div>
              <div className={styles.section}>
                <h3>{isEn ? `Disbursed Loan History (${loans?.length || 0})` : `Lịch sử các khoản vay (${loans?.length || 0})`}</h3>
                {loans && loans.length > 0 ? (
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>{isEn ? 'Loan ID' : 'Mã Khoản Vay'}</th>
                        <th>{isEn ? 'Principal Amount' : 'Số tiền gốc'}</th>
                        <th>{isEn ? 'Outstanding Balance' : 'Dư nợ còn lại'}</th>
                        <th>{isEn ? 'Interest Rate' : 'Lãi suất'}</th>
                        <th>{isEn ? 'Debt Group' : 'Nhóm nợ'}</th>
                        <th>{isEn ? 'Status' : 'Trạng thái'}</th>
                        <th>{isEn ? 'Disbursed Date' : 'Ngày giải ngân'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loans.map(l => (
                        <tr key={l.loanId}>
                          <td><strong>{l.loanId ? l.loanId.substring(0, 8) : 'N/A'}</strong></td>
                          <td>₫{Number(l.principalAmount || 0).toLocaleString()}</td>
                          <td style={{ color: l.outstandingPrincipal > 0 ? '#ef4444' : (isDark ? '#9ba1b0' : '#475569'), fontWeight: 600 }}>
                            ₫{Number(l.outstandingPrincipal || 0).toLocaleString()}
                          </td>
                          <td>{l.interestRate}%/{isEn ? 'yr' : 'năm'}</td>
                          <td>
                            <span className={styles.badge} style={{
                              backgroundColor: l.debtGroup >= 3 ? (isDark ? 'rgba(239, 68, 68, 0.2)' : '#fee2e2') : (isDark ? 'rgba(255, 255, 255, 0.08)' : '#f1f5f9'),
                              color: l.debtGroup >= 3 ? '#ef4444' : (isDark ? '#f4f5f8' : '#334155')
                            }}>
                              {isEn ? `Group ${l.debtGroup || 1}` : `Nhóm ${l.debtGroup || 1}`}
                            </span>
                          </td>
                          <td>
                            <span className={`${styles.badge} ${l.status === 'ACTIVE' ? styles.badgeSuccess :
                              (l.status === 'CLOSED' ? styles.badgeNeutral : styles.badgeDanger)
                              }`}>
                              {l.status}
                            </span>
                          </td>
                          <td>
                            {l.disbursedAt ? new Date(l.disbursedAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN') : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p style={{ color: isDark ? '#9ba1b0' : '#64748b', fontSize: '13px', margin: 0 }}>
                    {isEn ? 'Customer has no disbursed loans yet.' : 'Khách hàng chưa có khoản vay nào được giải ngân.'}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
