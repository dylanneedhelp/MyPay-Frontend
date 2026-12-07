import React from 'react';
import { Eye } from 'lucide-react';
import { Button } from '../../components/Button/Button';
import { useLanguage } from '../../context/LanguageContext';
import styles from './ApprovalQueue.module.scss';

export const ApprovalTable = ({ applications, onViewDetail }) => {
    const { isEn } = useLanguage();

    if (applications.length === 0) {
        return <div className={styles.emptyState}>{isEn ? 'No appraised applications waiting for approval.' : 'Không có hồ sơ nào đang chờ phê duyệt.'}</div>;
    }

    const formatCurrency = (val) => val?.toLocaleString('vi-VN') + ' VND';
    const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString(isEn ? 'en-US' : 'vi-VN');

    return (
        <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>{isEn ? 'App ID' : 'Mã Hồ Sơ'}</th>
                        <th>{isEn ? 'Customer' : 'Khách Hàng'}</th>
                        <th>{isEn ? 'Requested Amount' : 'Số Tiền Yêu Cầu'}</th>
                        <th>{isEn ? 'Term' : 'Kỳ Hạn'}</th>
                        <th>{isEn ? 'Submitted At' : 'Ngày Nộp'}</th>
                        <th>{isEn ? 'Status' : 'Trạng Thái'}</th>
                        <th className={styles.actionColumn}>{isEn ? 'Action' : 'Thao Tác'}</th>
                    </tr>
                </thead>
                <tbody>
                    {applications.map((app) => (
                        <tr key={app.id}>
                            <td className={styles.monoText}>{app.id.substring(0, 8).toUpperCase()}</td>
                            <td className={styles.boldText}>{app.accountName}</td>
                            <td className={styles.highlightText}>{formatCurrency(app.requestedAmount)}</td>
                            <td>{app.termMonths} {isEn ? 'months' : 'tháng'}</td>
                            <td>{formatDate(app.createdAt)}</td>
                            <td>
                                <span className={styles.statusBadge}>{app.status}</span>
                            </td>
                            <td className={styles.actionColumn}>
                                <Button
                                    variant="secondary"
                                    className={styles.viewBtn}
                                    onClick={() => onViewDetail(app)}
                                >
                                    <Eye size={16} /> {isEn ? 'Review' : 'Xem'}
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
