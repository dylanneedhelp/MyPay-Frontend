import React, { useState, useEffect } from 'react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { DollarSign, Zap, RefreshCw, Landmark, AlertCircle, FileText } from 'lucide-react';
import { DisbursementModal } from '../../components/Disbursements/DisbursementModal';
import { CreditContractModal } from '../../components/CreditContract/CreditContractModal';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../config/axios';
import styles from './Disbursements.module.scss';

export const Disbursements = () => {
  const { isEn } = useLanguage();
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [viewingContractLoan, setViewingContractLoan] = useState(null);

  const fetchSignedLoans = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/loans/loans?status=SIGNED');
      if (response.data && response.data.data && response.data.data.content) {
        setLoans(response.data.data.content);
      } else {
        setLoans([]);
      }
    } catch (error) {
      console.error('Failed to fetch signed loans:', error);
      setLoans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSignedLoans();
  }, []);

  const formatVnd = (val) => {
    return (val || 0).toLocaleString('vi-VN') + ' ₫';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.titleArea}>
          <h1>{isEn ? 'Disbursement Queue' : 'Hàng Chờ Giải Ngân Vốn (Disbursement Queue)'}</h1>
          <p>{isEn ? 'Signed loan contracts (SIGNED) awaiting accountant fund verification and capital release.' : 'Danh sách các hợp đồng vay đã ký duyệt (SIGNED), chờ Kế toán đối soát hạn mức quỹ và cấp vốn.'}</p>
        </div>
        <Button
          variant="secondary"
          onClick={fetchSignedLoans}
          disabled={loading}
          className={styles.refreshBtn}
        >
          <RefreshCw size={16} className={loading ? styles.spinning : ''} />
          <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
        </Button>
      </div>

      <Card className={styles.tableCard}>
        {loading ? (
          <div className={styles.emptyState}>
            <RefreshCw size={24} className={styles.spinning} />
            <p>{isEn ? 'Loading pending disbursement list...' : 'Đang tải danh sách hồ sơ chờ giải ngân...'}</p>
          </div>
        ) : loans.length === 0 ? (
          <div className={styles.emptyState}>
            <AlertCircle size={28} color="#94a3b8" />
            <p>{isEn ? 'No loans currently awaiting disbursement (SIGNED).' : 'Hiện không có khoản vay nào chờ giải ngân (SIGNED).'}</p>
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'Loan ID' : 'Mã Khoản Vay'}</th>
                <th>{isEn ? 'Customer' : 'Khách Hàng'}</th>
                <th>{isEn ? 'Principal Amount' : 'Số Tiền Vay Gốc'}</th>
                <th>{isEn ? 'Interest Rate' : 'Lãi Suất'}</th>
                <th>{isEn ? 'Status' : 'Trạng Thái'}</th>
                <th className={styles.textCenter}>{isEn ? 'Actions' : 'Hành Động'}</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.loanId}>
                  <td className={styles.fw600}>
                    <span className={styles.loanIdBadge}>{loan.loanId}</span>
                  </td>
                  <td>
                    <strong>{loan.accountName || (isEn ? 'MyPay Customer' : 'Khách hàng MyPay')}</strong>
                  </td>
                  <td className={styles.amountCol}>
                    {formatVnd(loan.principalAmount)}
                  </td>
                  <td>{loan.interestRate || 12}% / {isEn ? 'yr' : 'năm'}</td>
                  <td>
                    <span className={styles.statusSigned}>{isEn ? 'Awaiting Disbursement' : 'Chờ Giải Ngân'}</span>
                  </td>
                  <td className={styles.textCenter}>
                    <button
                      className={styles.contractActionBtn}
                      onClick={() => setViewingContractLoan(loan)}
                      title={isEn ? 'View and print credit contract' : 'Xem và in Hợp đồng tín dụng điện tử'}
                    >
                      <FileText size={14} />
                      <span>{isEn ? 'Contract' : 'Hợp Đồng'}</span>
                    </button>
                    <button
                      className={styles.disburseActionBtn}
                      onClick={() => setSelectedLoan(loan)}
                    >
                      <Zap size={14} />
                      <span>{isEn ? 'Disburse' : 'Giải Ngân'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      {viewingContractLoan && (
        <CreditContractModal
          loan={viewingContractLoan}
          onClose={() => setViewingContractLoan(null)}
        />
      )}

      {selectedLoan && (
        <DisbursementModal
          loan={selectedLoan}
          onClose={() => setSelectedLoan(null)}
          onSuccess={() => {
            fetchSignedLoans();
          }}
        />
      )}
    </div>
  );
};

