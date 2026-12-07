import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../components/Card/Card';
import { Search, RefreshCw, LifeBuoy, Clock, CheckCircle, MessageSquare, AlertCircle, ShieldAlert } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { TicketDetailModal } from './TicketDetailModal';
import { useLanguage } from '../../context/LanguageContext';
import styles from './Helpdesk.module.scss';

export const Helpdesk = () => {
  const { isEn } = useLanguage();
  const [tickets, setTickets] = useState([]);
  const [overview, setOverview] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const fetchOverview = async () => {
    try {
      const res = await api.get(API_ENDPOINTS.HELPDESK.OVERVIEW);
      if (res.data?.data) {
        setOverview(res.data.data);
      }
    } catch (err) {
      console.error('Lỗi tải thống kê Helpdesk:', err);
    }
  };

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (categoryFilter !== 'ALL') params.category = categoryFilter;
      if (priorityFilter !== 'ALL') params.priority = priorityFilter;

      const res = await api.get(API_ENDPOINTS.HELPDESK.TICKETS(params));
      if (res.data?.data) {
        setTickets(res.data.data);
      } else {
        setTickets([]);
      }
    } catch (err) {
      console.error('Lỗi tải danh sách Ticket:', err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, priorityFilter]);

  useEffect(() => {
    fetchOverview();
    fetchTickets();
  }, [fetchTickets]);

  const handleRefresh = () => {
    fetchOverview();
    fetchTickets();
  };

  const getCategoryLabel = (cat) => {
    if (isEn) {
      switch (cat) {
        case 'TRANSACTION_ISSUE': return 'Top-up / Withdrawal';
        case 'DISBURSEMENT_LOAN': return 'Disbursement / Loan';
        case 'EKYC_VERIFICATION': return 'eKYC Identity';
        case 'INTEREST_AND_FEE': return 'Interest & Fees';
        case 'ACCOUNT_SECURITY': return 'Account Security';
        default: return 'Other';
      }
    }
    switch (cat) {
      case 'TRANSACTION_ISSUE': return 'Nạp/Rút ví';
      case 'DISBURSEMENT_LOAN': return 'Giải ngân/Vay';
      case 'EKYC_VERIFICATION': return 'Hồ sơ eKYC';
      case 'INTEREST_AND_FEE': return 'Lãi suất/Phí';
      case 'ACCOUNT_SECURITY': return 'Bảo mật tài khoản';
      default: return 'Khác';
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'OPEN':
        return <span className={`${styles.badge} ${styles.statusOPEN}`}>{isEn ? 'Open' : 'Chờ tiếp nhận'}</span>;
      case 'IN_PROGRESS':
        return <span className={`${styles.badge} ${styles.statusIN_PROGRESS}`}>{isEn ? 'In Progress' : 'Đang xử lý'}</span>;
      case 'RESOLVED':
        return <span className={`${styles.badge} ${styles.statusRESOLVED}`}>{isEn ? 'Resolved' : 'Đã giải quyết'}</span>;
      case 'CLOSED':
        return <span className={`${styles.badge} ${styles.statusCLOSED}`}>{isEn ? 'Closed' : 'Đã đóng'}</span>;
      default:
        return <span className={styles.badge}>{status}</span>;
    }
  };

  const renderPriorityBadge = (priority) => {
    switch (priority) {
      case 'LOW':
        return <span className={`${styles.badge} ${styles.priorityLOW}`}>{isEn ? 'Low' : 'Thấp'}</span>;
      case 'MEDIUM':
        return <span className={`${styles.badge} ${styles.priorityMEDIUM}`}>{isEn ? 'Medium' : 'Bình thường'}</span>;
      case 'HIGH':
        return <span className={`${styles.badge} ${styles.priorityHIGH}`}>{isEn ? 'High' : 'Cao'}</span>;
      case 'URGENT':
        return <span className={`${styles.badge} ${styles.priorityURGENT}`}>{isEn ? 'Urgent' : 'Khẩn cấp'}</span>;
      default:
        return <span className={styles.badge}>{priority}</span>;
    }
  };

  return (
    <div className={styles.helpdeskPage}>
      {/* 1. TOP 4 KPI CARDS */}
      <div className={styles.kpiGrid}>
        <div className={`${styles.kpiCard} ${styles.totalCard}`}>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiTitle}>{isEn ? 'Total Support Tickets' : 'Tổng Yêu Cầu Khiếu Nại'}</span>
            <span className={styles.kpiValue}>{overview.totalTickets}</span>
          </div>
          <div className={styles.kpiIconBox}><LifeBuoy size={24} /></div>
        </div>

        <div className={`${styles.kpiCard} ${styles.openCard}`}>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiTitle}>{isEn ? 'Open (Awaiting)' : 'Chờ Tiếp Nhận (OPEN)'}</span>
            <span className={styles.kpiValue}>{overview.openTickets}</span>
          </div>
          <div className={styles.kpiIconBox}><Clock size={24} /></div>
        </div>

        <div className={`${styles.kpiCard} ${styles.inProgressCard}`}>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiTitle}>{isEn ? 'In Progress' : 'Đang Xử Lý (IN PROGRESS)'}</span>
            <span className={styles.kpiValue}>{overview.inProgressTickets}</span>
          </div>
          <div className={styles.kpiIconBox}><RefreshCw size={24} /></div>
        </div>

        <div className={`${styles.kpiCard} ${styles.resolvedCard}`}>
          <div className={styles.kpiInfo}>
            <span className={styles.kpiTitle}>{isEn ? 'Resolved' : 'Đã Giải Quyết (RESOLVED)'}</span>
            <span className={styles.kpiValue}>{overview.resolvedTickets}</span>
          </div>
          <div className={styles.kpiIconBox}><CheckCircle size={24} /></div>
        </div>
      </div>

      {/* 2. MAIN TABLE CARD */}
      <Card className={styles.tableCard}>
        {/* Toolbar */}
        <div className={styles.toolbar}>
          <div className={styles.searchAndFilters}>
            <div className={styles.searchBox}>
              <Search size={18} />
              <input
                type="text"
                placeholder={isEn ? 'Search ticket code, customer, phone...' : 'Tìm mã ticket, tên KH, SĐT hoặc tiêu đề...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select className={styles.selectBox} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">{isEn ? 'All statuses' : 'Tất cả trạng thái'}</option>
              <option value="OPEN">{isEn ? 'Open' : 'Chờ tiếp nhận'}</option>
              <option value="IN_PROGRESS">{isEn ? 'In Progress' : 'Đang xử lý'}</option>
              <option value="RESOLVED">{isEn ? 'Resolved' : 'Đã giải quyết'}</option>
              <option value="CLOSED">{isEn ? 'Closed' : 'Đã đóng'}</option>
            </select>

            <select className={styles.selectBox} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="ALL">{isEn ? 'All categories' : 'Tất cả danh mục'}</option>
              <option value="DISBURSEMENT_LOAN">{isEn ? 'Disbursement & Loan' : 'Giải ngân & Vay vốn'}</option>
              <option value="TRANSACTION_ISSUE">{isEn ? 'Top-up / Withdrawal' : 'Giao dịch Nạp / Rút ví'}</option>
              <option value="EKYC_VERIFICATION">{isEn ? 'eKYC Identity' : 'Hồ sơ định danh eKYC'}</option>
              <option value="INTEREST_AND_FEE">{isEn ? 'Interest & Fees' : 'Lãi suất & Phí phạt'}</option>
              <option value="ACCOUNT_SECURITY">{isEn ? 'Account Security' : 'Bảo mật tài khoản'}</option>
              <option value="OTHER">{isEn ? 'Other requests' : 'Yêu cầu khác'}</option>
            </select>

            <select className={styles.selectBox} value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="ALL">{isEn ? 'All priorities' : 'Tất cả độ ưu tiên'}</option>
              <option value="URGENT">{isEn ? 'Urgent' : 'Khẩn cấp'}</option>
              <option value="HIGH">{isEn ? 'High' : 'Cao'}</option>
              <option value="MEDIUM">{isEn ? 'Medium' : 'Bình thường'}</option>
              <option value="LOW">{isEn ? 'Low' : 'Thấp'}</option>
            </select>
          </div>

          <button type="button" className={styles.refreshBtn} onClick={handleRefresh}>
            <RefreshCw size={15} className={loading ? styles.spinning : ''} />
            <span>{isEn ? 'Refresh' : 'Làm Mới'}</span>
          </button>
        </div>

        {/* Table list */}
        <div className={styles.tableResponsive}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{isEn ? 'Ticket Code' : 'Mã Ticket'}</th>
                <th>{isEn ? 'Customer' : 'Khách Hàng'}</th>
                <th>{isEn ? 'Category' : 'Danh Mục'}</th>
                <th>{isEn ? 'Subject' : 'Tiêu Đề Yêu Cầu'}</th>
                <th>{isEn ? 'Priority' : 'Ưu Tiên'}</th>
                <th>{isEn ? 'Status' : 'Trạng Thái'}</th>
                <th>{isEn ? 'Assigned To' : 'Phụ Trách'}</th>
                <th>{isEn ? 'Created At' : 'Ngày Tạo'}</th>
                <th style={{ textAlign: 'center' }}>{isEn ? 'Action' : 'Thao Tác'}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className={styles.emptyState}>
                    <RefreshCw size={24} className={styles.spinning} style={{ margin: '0 auto 8px' }} />
                    <div>{isEn ? 'Loading helpdesk data...' : 'Đang tải dữ liệu Trung tâm Khiếu nại...'}</div>
                  </td>
                </tr>
              ) : tickets.length > 0 ? (
                tickets.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className={styles.ticketCodeCell}>{t.ticketCode}</span>
                    </td>
                    <td>
                      <div className={styles.customerCell}>
                        <span className={styles.custName}>{t.customerName || 'N/A'}</span>
                        <span className={styles.custPhone}>{t.customerPhone || t.accountId}</span>
                      </div>
                    </td>
                    <td>
                      <span className={styles.categoryCell}>
                        {getCategoryLabel(t.category)}
                      </span>
                    </td>
                    <td>
                      <div className={styles.subjectCell} title={t.subject}>
                        {t.subject}
                      </div>
                    </td>
                    <td>{renderPriorityBadge(t.priority)}</td>
                    <td>{renderStatusBadge(t.status)}</td>
                    <td>
                      <span className={`${styles.assignedCell} ${!t.assignedTo ? styles.unassigned : ''}`}>
                        {t.assignedTo || (isEn ? 'Unassigned' : 'Chưa phân công')}
                      </span>
                    </td>
                    <td>
                      <span className={styles.dateCell}>
                        {t.createdAt ? new Date(t.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className={styles.actionBtn}
                        onClick={() => setSelectedTicketId(t.id)}
                        title={isEn ? 'View detail & Process' : 'Xem chi tiết & Xử lý'}
                      >
                        <MessageSquare size={14} />
                        <span>{isEn ? 'Handle' : 'Xử lý'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className={styles.emptyState}>
                    {isEn ? 'No support tickets match the current filters.' : 'Không tìm thấy yêu cầu khiếu nại nào phù hợp với bộ lọc.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Ticket Detail Modal */}
      {selectedTicketId && (
        <TicketDetailModal
          ticketId={selectedTicketId}
          onClose={() => setSelectedTicketId(null)}
          onUpdated={handleRefresh}
        />
      )}
    </div>
  );
};
