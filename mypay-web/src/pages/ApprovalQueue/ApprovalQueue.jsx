import React, { useState, useEffect } from 'react';
import { Card } from '../../components/Card/Card';
import { ApprovalTable } from './ApprovalTable';
import { ApprovalModal } from './ApprovalModal';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../config/axios';
import styles from './ApprovalQueue.module.scss';

export const ApprovalQueue = () => {
  const { isEn } = useLanguage();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/loans/applications?status=APPRAISING');
      if (response.data?.code === 1000 && response.data.data?.content) {
        setApplications(response.data.data.content);
      } else {
        setApplications([]);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleDecisionSuccess = () => {
    setSelectedApp(null);
    fetchApplications(); // Tải lại danh sách sau khi duyệt/từ chối
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>{isEn ? 'Approval Queue' : 'Phê Duyệt Hồ Sơ (Approval Queue)'}</h1>
        <p>{isEn ? 'Appraised applications awaiting manager decision.' : 'Danh sách các hồ sơ đã qua thẩm định, chờ Trưởng phòng ra quyết định.'}</p>
      </div>

      <Card className={styles.tableCard}>
        {loading ? (
          <div className={styles.loadingState}>{isEn ? 'Loading...' : 'Đang tải dữ liệu...'}</div>
        ) : (
          <ApprovalTable
            applications={applications}
            onViewDetail={(app) => setSelectedApp(app)}
          />
        )}
      </Card>

      {selectedApp && (
        <ApprovalModal
          application={selectedApp}
          onClose={() => setSelectedApp(null)}
          onDecisionSuccess={handleDecisionSuccess}
        />
      )}
    </div>
  );
};