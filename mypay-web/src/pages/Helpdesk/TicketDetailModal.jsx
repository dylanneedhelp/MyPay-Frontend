import React, { useState, useEffect, useRef } from 'react';
import { X, Send, User, Phone, CheckCircle, Clock, AlertTriangle, ShieldCheck, RefreshCw, MessageSquare } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useLanguage } from '../../context/LanguageContext';
import styles from './TicketDetailModal.module.scss';

export const TicketDetailModal = ({ ticketId, onClose, onUpdated }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  // Form states for status update
  const [status, setStatus] = useState('OPEN');
  const [priority, setPriority] = useState('MEDIUM');
  const [assignedTo, setAssignedTo] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');

  const messagesEndRef = useRef(null);

  const fetchDetail = async () => {
    try {
      setLoading(true);
      const res = await api.get(API_ENDPOINTS.HELPDESK.DETAIL(ticketId));
      if (res.data?.data) {
        const data = res.data.data;
        setTicket(data);
        setStatus(data.status || 'OPEN');
        setPriority(data.priority || 'MEDIUM');
        setAssignedTo(data.assignedTo || '');
        setResolutionNote(data.resolutionNote || '');
      }
    } catch (err) {
      console.error('Lỗi tải chi tiết ticket:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      fetchDetail();
    }
  }, [ticketId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.messages]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await api.put(API_ENDPOINTS.HELPDESK.UPDATE_STATUS(ticketId), {
        status,
        priority,
        assignedTo,
        resolutionNote
      });
      if (res.data?.data) {
        setTicket(res.data.data);
        if (onUpdated) onUpdated();
      }
    } catch (err) {
      console.error('Lỗi cập nhật trạng thái:', err);
      alert(err.response?.data?.message || 'Cập nhật trạng thái thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = async () => {
    if (!replyText.trim()) return;

    try {
      setSendingMsg(true);
      const res = await api.post(API_ENDPOINTS.HELPDESK.SEND_MESSAGE(ticketId), {
        message: replyText.trim()
      });
      if (res.data?.data) {
        setTicket(res.data.data);
        setStatus(res.data.data.status);
        setReplyText('');
        if (onUpdated) onUpdated();
      }
    } catch (err) {
      console.error('Lỗi gửi tin nhắn CSKH:', err);
      alert('Không thể gửi phản hồi, vui lòng thử lại.');
    } finally {
      setSendingMsg(false);
    }
  };

  const getCategoryLabel = (cat) => {
    switch (cat) {
      case 'TRANSACTION_ISSUE': return isEn ? 'Deposit / Withdrawal Issue' : 'Giao dịch Nạp / Rút ví';
      case 'DISBURSEMENT_LOAN': return isEn ? 'Disbursement / Loan Issue' : 'Vấn đề Giải ngân / Khoản vay';
      case 'EKYC_VERIFICATION': return isEn ? 'eKYC Identity Review' : 'Hồ sơ định danh eKYC';
      case 'INTEREST_AND_FEE': return isEn ? 'Interest Rate & Penalty Fee' : 'Lãi suất & Phí phạt';
      case 'ACCOUNT_SECURITY': return isEn ? 'Account Security & Access' : 'Bảo mật tài khoản';
      default: return isEn ? 'General Inquiry' : 'Yêu cầu khác';
    }
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* HEADER */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitleBox}>
            <div className={styles.iconCircle}>
              <MessageSquare size={22} />
            </div>
            <div>
              <h2>{isEn ? 'Ticket Resolution & Customer Support' : 'Xử Lý Khiếu Nại & Hỗ Trợ Khách Hàng'}</h2>
              {ticket && (
                <span className={styles.ticketBadge}>
                  {ticket.ticketCode} • {getCategoryLabel(ticket.category)}
                </span>
              )}
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} title={isEn ? 'Close' : 'Đóng'}>
            <X size={20} />
          </button>
        </div>

        {/* BODY (2 COLUMNS) */}
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: '#64748b' }}>
            <RefreshCw size={28} className={styles.spinning} style={{ margin: '0 auto 12px' }} />
            <p>{isEn ? 'Loading ticket details...' : 'Đang tải thông tin ticket...'}</p>
          </div>
        ) : ticket ? (
          <div className={styles.modalBody}>
            {/* LEFT COLUMN: TICKET INFO & WORKFLOW ACTION FORM */}
            <div className={styles.leftPane}>
              {/* Customer summary */}
              <div className={styles.sectionBox}>
                <div className={styles.sectionTitle}>{isEn ? 'Customer Profile' : 'Thông tin khách hàng'}</div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Full Name:' : 'Họ và tên:'}</span>
                  <span className={styles.infoValue}>{ticket.customerName || 'N/A'}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Phone Number:' : 'Số điện thoại:'}</span>
                  <span className={styles.infoValue}>{ticket.customerPhone || (isEn ? 'Not provided' : 'Chưa cập nhật')}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Account ID:' : 'Mã tài khoản:'}</span>
                  <span className={styles.infoValue} style={{ fontFamily: 'monospace' }}>{ticket.accountId}</span>
                </div>
              </div>

              {/* Ticket description */}
              <div className={styles.sectionBox}>
                <div className={styles.sectionTitle}>{isEn ? 'Complaint Details' : 'Nội dung khiếu nại'}</div>
                <div className={styles.subjectText}>{ticket.subject}</div>
                <div className={styles.descText}>{ticket.description}</div>
              </div>

              {/* Workflow Status Action Form */}
              <form onSubmit={handleUpdateStatus} className={`${styles.sectionBox} ${styles.actionForm}`}>
                <div className={styles.sectionTitle}>{isEn ? 'Resolution Decision & Support Protocol' : 'Quyết định giải quyết (Biên bản CSKH)'}</div>

                <div>
                  <label>{isEn ? 'Resolution Status (*)' : 'Trạng thái xử lý (*)'}</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="OPEN">{isEn ? 'Pending Review (OPEN)' : 'Chờ tiếp nhận (OPEN)'}</option>
                    <option value="IN_PROGRESS">{isEn ? 'In Progress (IN_PROGRESS)' : 'Đang xử lý (IN_PROGRESS)'}</option>
                    <option value="RESOLVED">{isEn ? 'Resolved (RESOLVED)' : 'Đã giải quyết xong (RESOLVED)'}</option>
                    <option value="CLOSED">{isEn ? 'Closed (CLOSED)' : 'Đã đóng (CLOSED)'}</option>
                  </select>
                </div>

                <div>
                  <label>{isEn ? 'Priority Level' : 'Mức độ ưu tiên'}</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option value="LOW">{isEn ? 'Low (LOW)' : 'Thấp (LOW)'}</option>
                    <option value="MEDIUM">{isEn ? 'Normal (MEDIUM)' : 'Bình thường (MEDIUM)'}</option>
                    <option value="HIGH">{isEn ? 'High (HIGH)' : 'Cao (HIGH)'}</option>
                    <option value="URGENT">{isEn ? 'Urgent (URGENT)' : 'Khẩn cấp (URGENT)'}</option>
                  </select>
                </div>

                <div>
                  <label>{isEn ? 'Assignee / Officer in Charge' : 'Chuyên viên phụ trách'}</label>
                  <input
                    type="text"
                    placeholder={isEn ? 'Enter officer name...' : 'Nhập tên nhân viên phụ trách...'}
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                  />
                </div>

                <div>
                  <label>{isEn ? 'Resolution Report / Audit Notes' : 'Biên bản giải quyết / Kết quả tra soát'}</label>
                  <textarea
                    placeholder={isEn ? 'Provide corrective actions, transaction trace ID, or resolution note...' : 'Ghi rõ phương án khắc phục, mã tra soát giao dịch hoặc nguyên nhân...'}
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                  />
                </div>

                <button type="submit" className={styles.updateBtn} disabled={submitting}>
                  {submitting ? (
                    <>
                      <RefreshCw size={16} className={styles.spinning} />
                      <span>{isEn ? 'Saving...' : 'Đang lưu...'}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} />
                      <span>{isEn ? 'Update Status & Protocol' : 'Cập Nhật Tiến Độ & Biên Bản'}</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* RIGHT COLUMN: REALTIME CONVERSATION */}
            <div className={styles.rightPane}>
              <div className={styles.chatHeader}>
                <h3>
                  <MessageSquare size={16} />
                  <span>{isEn ? '2-Way Customer Conversation' : 'Trao Đổi 2 Chiều Với Khách Hàng'}</span>
                </h3>
                <span>{ticket.messages?.length || 0} {isEn ? 'messages' : 'tin nhắn'}</span>
              </div>

              <div className={styles.messagesList}>
                {ticket.messages && ticket.messages.length > 0 ? (
                  ticket.messages.map((msg) => {
                    const isStaff = msg.senderType === 'ADMIN' || msg.senderType === 'SUPPORT';
                    return (
                      <div
                        key={msg.id}
                        className={`${styles.msgItem} ${isStaff ? styles.fromStaff : styles.fromCustomer}`}
                      >
                        <div className={styles.msgSender}>
                          {isStaff 
                            ? (isEn ? `🛡️ ${msg.senderName || 'MyPay Support'}` : `🛡️ ${msg.senderName || 'CSKH MyPay'}`) 
                            : (isEn ? `👤 ${msg.senderName || 'Customer'}` : `👤 ${msg.senderName || 'Khách hàng'}`)}
                        </div>
                        <div className={styles.msgBubble}>{msg.message}</div>
                        <div className={styles.msgTime}>
                          {msg.createdAt ? new Date(msg.createdAt).toLocaleString(isEn ? 'en-US' : 'vi-VN') : ''}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ textAlign: 'center', color: '#94a3b8', margin: 'auto 0' }}>
                    {isEn ? 'No messages exchanged in this ticket yet.' : 'Chưa có tin nhắn trao đổi nào trong ticket này.'}
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Reply Input */}
              <div className={styles.chatFooter}>
                <textarea
                  placeholder={isEn ? 'Enter reply to customer (Shift + Enter for new line)...' : 'Nhập nội dung phản hồi gửi khách hàng (Shift + Enter để xuống dòng)...'}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={sendingMsg}
                />
                <button
                  type="button"
                  className={styles.sendBtn}
                  onClick={handleSendMessage}
                  disabled={sendingMsg || !replyText.trim()}
                  title={isEn ? 'Send reply' : 'Gửi phản hồi'}
                >
                  {sendingMsg ? <RefreshCw size={18} className={styles.spinning} /> : <Send size={18} />}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
