import React, { useState, useEffect } from 'react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../config/axios';
import styles from './EkycQueue.module.scss';
import { EkycDetailModal } from './EkycDetailModal';

export const EkycQueue = () => {
  const { isEn } = useLanguage();
  const [kycList, setKycList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKyc, setSelectedKyc] = useState(null);

  const fetchPendingKycs = async () => {
    try {
      setLoading(true);
      const response = await api.get('/appraiser/pending-kycs');
      if (response.data && response.data.data && response.data.data.content) {
        setKycList(response.data.data.content);
      } else {
        setKycList([]);
      }
    } catch (error) {
      console.error('Failed to fetch pending KYCs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingKycs();
  }, []);

  const handleVerifySuccess = () => {
    setSelectedKyc(null);
    fetchPendingKycs();
  };

  return (
    <div className={styles.container}>
      <Card className={styles.tableCard}>
        {loading ? (
          <div className={styles.emptyState}>{isEn ? 'Loading data...' : 'Đang tải dữ liệu...'}</div>
        ) : kycList.length === 0 ? (
          <div className={styles.emptyState}>{isEn ? 'No eKYC applications pending verification.' : 'Không có hồ sơ eKYC nào đang chờ duyệt.'}</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'KYC ID' : 'Mã KYC (ID)'}</th>
                <th>{isEn ? 'ID Card Number' : 'Số CMND/CCCD'}</th>
                <th>{isEn ? 'Status' : 'Trạng thái'}</th>
                <th>{isEn ? 'Action' : 'Thao tác'}</th>
              </tr>
            </thead>
            <tbody>
              {kycList.map((kyc) => (
                <tr key={kyc.id}>
                  <td>{kyc.id}</td>
                  <td>{kyc.idCardNumber}</td>
                  <td>{kyc.status}</td>
                  <td>
                    <Button 
                      className={styles.actionBtn}
                      onClick={() => setSelectedKyc(kyc)}
                    >
                      {isEn ? 'View Detail' : 'Xem chi tiết'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Modal chi tiết eKYC */}
      {selectedKyc && (
        <EkycDetailModal 
          kycData={selectedKyc} 
          onClose={() => setSelectedKyc(null)} 
          onVerifySuccess={handleVerifySuccess}
        />
      )}
    </div>
  );
};
