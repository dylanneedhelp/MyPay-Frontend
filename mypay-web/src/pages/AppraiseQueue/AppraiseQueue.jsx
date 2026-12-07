import React, { useState, useEffect } from 'react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../config/axios';
import styles from './AppraiseQueue.module.scss';
import { LoanAppraisalModal } from './LoanAppraisalModal';

export const AppraiseQueue = () => {
  const { isEn } = useLanguage();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);

  // Status is PENDING for applications needing appraisal
  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/loans/applications?status=PENDING');
      if (response.data && response.data.data && response.data.data.content) {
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

  const handleAppraiseSuccess = () => {
    setSelectedApp(null);
    fetchApplications();
  };

  return (
    <div className={styles.container}>
      <Card className={styles.tableCard}>
        {loading ? (
          <div className={styles.emptyState}>{isEn ? 'Loading...' : 'Đang tải...'}</div>
        ) : applications.length === 0 ? (
          <div className={styles.emptyState}>{isEn ? 'No pending applications for appraisal.' : 'Không có hồ sơ nào chờ thẩm định.'}</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'App ID' : 'Mã Hồ Sơ'}</th>
                <th>{isEn ? 'Customer' : 'Khách Hàng'}</th>
                <th>{isEn ? 'Amount Requested' : 'Số Tiền Vay'}</th>
                <th>{isEn ? 'Status' : 'Trạng Thái'}</th>
                <th>{isEn ? 'Created' : 'Ngày Nộp'}</th>
                <th>{isEn ? 'Action' : 'Thao Tác'}</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>{app.id}</td>
                  <td>{app.accountName}</td>
                  <td>{app.requestedAmount?.toLocaleString() || 'N/A'}</td>
                  <td>{app.status}</td>
                  <td>{app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'N/A'}</td>
                  <td>
                    <Button
                      className={styles.actionBtn}
                      onClick={() => setSelectedApp(app)}
                    >
                      {isEn ? 'Review' : 'Thẩm định'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {/* Modal thẩm định đơn vay */}
      {selectedApp && (
        <LoanAppraisalModal 
          applicationData={selectedApp} 
          onClose={() => setSelectedApp(null)}
          onAppraiseSuccess={handleAppraiseSuccess}
        />
      )}
    </div>
  );
};
