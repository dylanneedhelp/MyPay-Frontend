import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { SettingsHeader } from './components/SettingsHeader';
import { SettingsNavTabs } from './components/SettingsNavTabs';
import { PreferencesSettingsCard } from './components/PreferencesSettingsCard';
import { WalletSettingsCard } from './components/WalletSettingsCard';
import { LoanSettingsCard } from './components/LoanSettingsCard';
import { FeePenaltySettingsCard } from './components/FeePenaltySettingsCard';
import { FundAlertSettingsCard } from './components/FundAlertSettingsCard';
import { AuditLogTable } from './components/AuditLogTable';
import { ConfirmSettingModal } from './components/ConfirmSettingModal';
import styles from './Settings.module.scss';

export const Settings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { role } = useAuth();
  const isAdmin = Boolean(role && role.includes('ADMIN'));

  const [activeTab, setActiveTab] = useState(isAdmin ? 'WALLET' : 'PREFERENCES');
  const [settingsList, setSettingsList] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [originalValues, setOriginalValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');

  // Đồng bộ tab từ URL search params (?tab=preferences | wallet | loan | fee | fund | audit)
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      const lower = tabParam.toLowerCase();
      if (lower === 'preferences') setActiveTab('PREFERENCES');
      else if (isAdmin && lower === 'wallet') setActiveTab('WALLET');
      else if (isAdmin && lower === 'loan') setActiveTab('LOAN');
      else if (isAdmin && lower === 'fee') setActiveTab('FEE_PENALTY');
      else if (isAdmin && lower === 'fund') setActiveTab('FUND_ALERT');
      else if (isAdmin && lower === 'audit') setActiveTab('AUDIT_LOG');
    } else if (!isAdmin) {
      setActiveTab('PREFERENCES');
    }
  }, [searchParams, isAdmin]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    const key = newTab === 'PREFERENCES' ? 'preferences' : newTab === 'WALLET' ? 'wallet' : newTab === 'LOAN' ? 'loan' : newTab === 'FEE_PENALTY' ? 'fee' : newTab === 'FUND_ALERT' ? 'fund' : 'audit';
    setSearchParams({ tab: key });
  };

  // Trạng thái nhật ký kiểm toán (Audit Trail)
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditFilter, setAuditFilter] = useState({ keyword: '', action: 'ALL' });
  const [pagination, setPagination] = useState({ currentPage: 0, totalPages: 1, totalElements: 0 });

  // Modal xác nhận thay đổi
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  // 1. Tải danh sách cấu hình từ Backend
  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(API_ENDPOINTS.SETTINGS.GET_ALL);
      if (res.data?.code === 200 && Array.isArray(res.data.data)) {
        const list = res.data.data;
        setSettingsList(list);

        const valuesMap = {};
        list.forEach((item) => {
          valuesMap[item.settingKey] = item.settingValue;
        });

        setFormValues(valuesMap);
        setOriginalValues(valuesMap);

        // Tìm thời điểm cập nhật mới nhất
        const latestDate = list
          .map((i) => i.updatedAt)
          .filter(Boolean)
          .sort()
          .reverse()[0];
        if (latestDate) {
          setLastUpdated(new Date(latestDate).toLocaleString('vi-VN'));
        }
      }
    } catch (err) {
      console.error('Lỗi khi tải cấu hình hệ thống:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Tải danh sách nhật ký kiểm toán (Audit Trail)
  const fetchAuditLogs = useCallback(async (page = 0, currentFilter = auditFilter) => {
    try {
      setAuditLoading(true);
      const params = {
        page,
        size: 15,
        keyword: currentFilter.keyword,
        action: currentFilter.action
      };
      const res = await api.get(API_ENDPOINTS.AUDIT_LOGS(params));
      if (res.data?.code === 200 && res.data.data) {
        const pageData = res.data.data;
        setAuditLogs(pageData.content || []);
        setPagination({
          currentPage: pageData.number || 0,
          totalPages: pageData.totalPages || 1,
          totalElements: pageData.totalElements || 0
        });
      }
    } catch (err) {
      console.error('Lỗi khi tải nhật ký kiểm toán:', err);
      setAuditLogs([]);
    } finally {
      setAuditLoading(false);
    }
  }, [auditFilter]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    if (activeTab === 'AUDIT_LOG') {
      fetchAuditLogs(0);
    }
  }, [activeTab, fetchAuditLogs]);

  // 3. Xử lý sửa trường dữ liệu
  const handleFieldChange = (key, value) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  // 4. Hủy bỏ thay đổi về nguyên trạng
  const handleResetChanges = () => {
    setFormValues({ ...originalValues });
  };

  // 5. Danh sách các tham số đang bị sửa đổi (Diff)
  const modifiedItems = useMemo(() => {
    const list = [];
    Object.keys(formValues).forEach((key) => {
      if (formValues[key] !== originalValues[key]) {
        const settingObj = settingsList.find((s) => s.settingKey === key);
        list.push({
          key,
          displayName: settingObj ? settingObj.displayName : key,
          oldValue: originalValues[key],
          newValue: formValues[key]
        });
      }
    });
    return list;
  }, [formValues, originalValues, settingsList]);

  // Đếm số trường thay đổi theo từng Tab để hiển thị badge
  const modifiedTabsCount = useMemo(() => {
    const counts = { WALLET: 0, LOAN: 0, FEE_PENALTY: 0, FUND_ALERT: 0 };
    modifiedItems.forEach((item) => {
      const s = settingsList.find((x) => x.settingKey === item.key);
      if (s && counts[s.settingGroup] !== undefined) {
        counts[s.settingGroup] += 1;
      }
    });
    return counts;
  }, [modifiedItems, settingsList]);

  // 6. Xác nhận lưu cấu hình hàng loạt
  const handleConfirmSave = async (reason) => {
    try {
      setSaving(true);
      const payload = {
        settings: modifiedItems.map((item) => ({
          settingKey: item.key,
          newValue: item.newValue
        })),
        reason
      };

      const res = await api.put(API_ENDPOINTS.SETTINGS.UPDATE_BATCH, payload);
      if (res.data?.code === 200) {
        setIsConfirmModalOpen(false);
        await fetchSettings();
        if (activeTab === 'AUDIT_LOG') {
          fetchAuditLogs(0);
        }
      }
    } catch (err) {
      console.error('Lỗi khi lưu cấu hình:', err);
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi lưu cấu hình hệ thống.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.settingsPage}>
      {/* 1. Header điều khiển */}
      <SettingsHeader
        hasPendingChanges={modifiedItems.length > 0}
        pendingChangesCount={modifiedItems.length}
        onResetChanges={handleResetChanges}
        onOpenConfirmModal={() => setIsConfirmModalOpen(true)}
        saving={saving}
        lastUpdated={lastUpdated}
      />

      {/* 2. Thanh Tab chuyển đổi */}
      <SettingsNavTabs
        activeTab={activeTab}
        onTabChange={handleTabChange}
        modifiedTabsCount={modifiedTabsCount}
        isAdmin={isAdmin}
      />

      {/* 3. Nội dung cấu hình theo từng Tab */}
      {activeTab === 'PREFERENCES' && (
        <PreferencesSettingsCard />
      )}

      {isAdmin && activeTab === 'WALLET' && (
        <WalletSettingsCard
          formValues={formValues}
          onChange={handleFieldChange}
          originalValues={originalValues}
        />
      )}

      {isAdmin && activeTab === 'LOAN' && (
        <LoanSettingsCard
          formValues={formValues}
          onChange={handleFieldChange}
          originalValues={originalValues}
        />
      )}

      {isAdmin && activeTab === 'FEE_PENALTY' && (
        <FeePenaltySettingsCard
          formValues={formValues}
          onChange={handleFieldChange}
          originalValues={originalValues}
        />
      )}

      {isAdmin && activeTab === 'FUND_ALERT' && (
        <FundAlertSettingsCard
          formValues={formValues}
          onChange={handleFieldChange}
          originalValues={originalValues}
        />
      )}

      {isAdmin && activeTab === 'AUDIT_LOG' && (
        <AuditLogTable
          logs={auditLogs}
          loading={auditLoading}
          filter={auditFilter}
          onFilterChange={(field, val) => {
            const nextFilter = { ...auditFilter, [field]: val };
            setAuditFilter(nextFilter);
            fetchAuditLogs(0, nextFilter);
          }}
          pagination={pagination}
          onPageChange={(newPage) => fetchAuditLogs(newPage)}
          onRefresh={() => fetchAuditLogs(pagination.currentPage)}
        />
      )}

      {/* 4. Modal xác nhận kiểm toán trước khi áp dụng */}
      <ConfirmSettingModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        modifiedItems={modifiedItems}
        onConfirm={handleConfirmSave}
        saving={saving}
      />
    </div>
  );
};
