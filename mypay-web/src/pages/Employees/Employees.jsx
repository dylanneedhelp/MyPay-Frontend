import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { Plus, Search, Edit2, RefreshCw } from 'lucide-react';
import { EmployeeModal } from '../../components/Employees/EmployeeModal';
import styles from './Employees.module.scss';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';

export const Employees = () => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const isEn = language === 'en';

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { token } = useAuth();

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(API_ENDPOINTS.EMPLOYEES);
      if (response.data?.code === 200) {
        setEmployees(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleOpenModal = (employee = null) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedEmployee(null);
    setIsModalOpen(false);
  };

  const handleSuccess = () => {
    handleCloseModal();
    fetchEmployees(); // Refresh data
  };

  const filteredEmployees = employees.filter(emp => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      (emp.fullName && emp.fullName.toLowerCase().includes(searchLower)) ||
      (emp.id && emp.id.toLowerCase().includes(searchLower)) ||
      (emp.department && emp.department.toLowerCase().includes(searchLower))
    );
  });

  return (
    <div className={styles.employeesPage}>
      <Card className={styles.tableCard}>
        <div className={styles.cardHeader}>
          <div className={styles.searchBox}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder={isEn ? 'Search by staff name, ID, or department...' : 'Tìm theo tên hoặc ID...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.refreshBtn}
              onClick={fetchEmployees}
              disabled={loading}
              title={isEn ? 'Refresh staff directory' : 'Tải lại danh sách'}
            >
              <RefreshCw size={16} className={loading ? styles.spinning : ''} />
              <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
            </button>
            <Button className={styles.addBtn} onClick={() => handleOpenModal()}>
              <Plus size={18} />
              <span>{isEn ? 'Add Staff' : 'Thêm Nhân Viên'}</span>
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
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{isEn ? 'Staff ID' : 'Mã NV'}</th>
                  <th>{isEn ? 'Full Name' : 'Họ Tên'}</th>
                  <th>Email</th>
                  <th>{isEn ? 'Department' : 'Phòng Ban'}</th>
                  <th>{isEn ? 'System Role' : 'Vai Trò'}</th>
                  <th>{isEn ? 'Status' : 'Trạng Thái'}</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((emp) => (
                    <tr key={emp.id} className={styles.clickableRow} onClick={() => handleOpenModal(emp)}>
                      <td className={styles.fw500}>{emp.id ? emp.id.substring(0, 8) : 'N/A'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {emp.avatar ? (
                            <img
                              src={emp.avatar}
                              alt={emp.fullName}
                              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}` }}
                            />
                          ) : (
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: isDark ? '#d3fb52' : '#0f172a',
                              color: isDark ? '#0b0c10' : '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              fontWeight: 700
                            }}>
                              {emp.fullName ? emp.fullName.charAt(0).toUpperCase() : 'NV'}
                            </div>
                          )}
                          <span style={{ fontWeight: 600 }}>{emp.fullName || 'N/A'}</span>
                        </div>
                      </td>
                      <td>{emp.email || 'N/A'}</td>
                      <td>{emp.department || 'N/A'}</td>
                      <td>
                        <span className={`${styles.badge} ${styles['role' + (emp.role || 'UNKNOWN')]}`}>
                          {emp.role || 'N/A'}
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.badge} ${styles['status' + (emp.status || 'UNKNOWN')]}`}>
                          {emp.status || 'N/A'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className={styles.emptyState}>
                      {isEn ? 'No staff members match the search criteria.' : 'Không tìm thấy nhân viên nào.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {isModalOpen && (
        <EmployeeModal
          employeeData={selectedEmployee}
          onClose={handleCloseModal}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
};
