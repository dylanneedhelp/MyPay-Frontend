import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Plus, MoreHorizontal, Edit2, Trash2, RefreshCw } from 'lucide-react';
import { InterestRateModal } from '../../components/InterestRates/InterestRateModal';
import styles from './InterestRates.module.scss';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const InterestRates = () => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);
  const [optionModalRate, setOptionModalRate] = useState(null);
  const { token } = useAuth();

  const fetchRates = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.ADMIN_INTEREST_RATES);
      if (response.data?.code === 1000) {
        setRates(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching interest rates:', error);
      setRates([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const handleOpenModal = (rate = null) => {
    setSelectedRate(rate);
    setIsModalOpen(true);
    setOptionModalRate(null);
  };

  const handleCloseModal = () => {
    setSelectedRate(null);
    setIsModalOpen(false);
  };

  const handleSuccess = () => {
    handleCloseModal();
    fetchRates();
  };

  const handleDelete = async (id) => {
    setOptionModalRate(null);
    if (window.confirm(isEn ? 'Are you sure you want to delete this interest rate tier?' : 'Bạn có chắc chắn muốn xóa gói lãi suất này không?')) {
      try {
        await api.delete(API_ENDPOINTS.ADMIN_INTEREST_RATE_BY_ID(id));
        fetchRates();
      } catch (err) {
        console.error('Error deleting rate:', err);
        alert(isEn ? 'Cannot delete this tier package. It may be linked to active loans.' : 'Không thể xóa gói này. Có thể gói đang được sử dụng ở đâu đó.');
      }
    }
  };

  const openOptionModal = (rate) => {
    setOptionModalRate(rate);
  };

  return (
    <div className={styles.ratesPage}>
      <Card className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <h2>{isEn ? 'Interest Rate Products & Tiers' : 'Gói Lãi Suất'}</h2>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.refreshBtn}
              onClick={fetchRates}
              disabled={loading}
              title={isEn ? 'Refresh list' : 'Tải lại danh sách'}
            >
              <RefreshCw size={16} className={loading ? styles.spinning : ''} />
              <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
            </button>
            <Button className={styles.addBtn} onClick={() => handleOpenModal()}>
              <Plus size={18} />
              <span>{isEn ? 'Add New Tier' : 'Thêm Gói Mới'}</span>
            </Button>
          </div>
        </div>

        {loading ? (
          <div className={styles.skeletonContainer}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className={styles.skeletonRow}>
                <div className={styles.skeletonCell}></div>
                <div className={styles.skeletonCell}></div>
                <div className={styles.skeletonCell}></div>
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
                  <th>{isEn ? 'Tier Code' : 'Mã Gói'}</th>
                  <th>{isEn ? 'Interest Rate' : 'Lãi Suất'}</th>
                  <th>{isEn ? 'Min Term' : 'Kỳ Hạn Tối Thiểu'}</th>
                  <th>{isEn ? 'Max Term' : 'Kỳ Hạn Tối Đa'}</th>
                  <th>{isEn ? 'Min Credit' : 'Hạn Mức Tối Thiểu'}</th>
                  <th>{isEn ? 'Max Credit' : 'Hạn Mức Tối Đa'}</th>
                  <th>{isEn ? 'Status' : 'Trạng Thái'}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rates.length > 0 ? (
                  rates.map((rate) => (
                    <tr key={rate.id}>
                      <td className={styles.fw500}>{rate.id?.substring(0, 8) || rate.id}</td>
                      <td className={styles.highlight}>{rate.interestRate}%/{isEn ? 'yr' : 'năm'}</td>
                      <td>{rate.minTermMonths} {isEn ? 'months' : 'tháng'}</td>
                      <td>{rate.maxTermMonths} {isEn ? 'months' : 'tháng'}</td>
                      <td>₫{rate.minAmount?.toLocaleString()}</td>
                      <td>₫{rate.maxAmount?.toLocaleString()}</td>
                      <td>
                        <span className={`${styles.badge} ${rate.isActive ? styles.statusACTIVE : styles.statusINACTIVE}`}>
                          {rate.isActive ? (isEn ? 'ACTIVE' : 'HOẠT ĐỘNG') : (isEn ? 'INACTIVE' : 'TẠM KHÓA')}
                        </span>
                      </td>
                      <td className={styles.actionsCell}>
                        <div className={styles.dropdownContainer}>
                          <button
                            className={styles.iconBtn}
                            onClick={() => openOptionModal(rate)}
                            title={isEn ? 'Options' : 'Tùy chọn'}
                          >
                            <MoreHorizontal size={20} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className={styles.emptyState}>
                      {isEn ? 'No interest rate tier packages found.' : 'Không tìm thấy gói lãi suất nào.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {isModalOpen && (
        <InterestRateModal
          rateData={selectedRate}
          onClose={handleCloseModal}
          onSuccess={handleSuccess}
        />
      )}

      {optionModalRate && (
        <div className={styles.optionModalOverlay} onClick={() => setOptionModalRate(null)}>
          <div className={styles.optionModalContent} onClick={e => e.stopPropagation()}>
            <h3>{isEn ? 'Interest Rate Tier Options' : 'Tùy Chọn Gói Lãi Suất'}</h3>
            <p>{isEn ? 'Package ID:' : 'Mã gói:'} <strong>{optionModalRate.id?.substring(0, 8)}</strong></p>
            <div className={styles.optionModalActions}>
              <button
                onClick={() => handleOpenModal(optionModalRate)}
                className={styles.editBtn}
              >
                <Edit2 size={18} />
                <span>{isEn ? 'Edit Tier' : 'Cập Nhật'}</span>
              </button>
              <button
                onClick={() => handleDelete(optionModalRate.id)}
                className={styles.deleteBtn}
              >
                <Trash2 size={18} />
                <span>{isEn ? 'Delete' : 'Xóa'}</span>
              </button>
            </div>
            <button className={styles.cancelBtn} onClick={() => setOptionModalRate(null)}>
              {isEn ? 'Close' : 'Đóng'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
