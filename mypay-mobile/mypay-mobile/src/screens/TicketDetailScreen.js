import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';

const TicketDetailScreen = ({ route, navigation }) => {
  const { ticketId } = route.params || {};
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const scrollViewRef = useRef(null);

  const fetchTicket = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get(`/customers/tickets/${ticketId}`);
      if (res.code === 1000 && res.data) {
        setTicket(res.data);
      }
    } catch (error) {
      console.log('Lỗi tải chi tiết ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      fetchTicket();
    }
  }, [ticketId]);

  const handleSendReply = async () => {
    if (!replyText.trim()) return;

    try {
      setSending(true);
      const res = await axiosClient.post(`/customers/tickets/${ticketId}/messages`, {
        message: replyText.trim(),
      });
      if (res.code === 1000 && res.data) {
        setTicket(res.data);
        setReplyText('');
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (error) {
      console.log('Lỗi gửi tin nhắn:', error);
    } finally {
      setSending(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPEN':
        return { label: 'Chờ tiếp nhận', bg: '#fef3c7', text: '#b45309' };
      case 'IN_PROGRESS':
        return { label: 'Đang xử lý', bg: '#dbeafe', text: '#1d4ed8' };
      case 'RESOLVED':
        return { label: 'Đã giải quyết', bg: '#dcfce7', text: '#15803d' };
      case 'CLOSED':
        return { label: 'Đã đóng', bg: '#f1f5f9', text: '#64748b' };
      default:
        return { label: status, bg: '#f1f5f9', text: '#64748b' };
    }
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'TRANSACTION_ISSUE': return 'Giao dịch Nạp/Rút';
      case 'DISBURSEMENT_LOAN': return 'Giải ngân & Vay vốn';
      case 'EKYC_VERIFICATION': return 'Định danh eKYC';
      case 'INTEREST_AND_FEE': return 'Lãi suất & Phí';
      case 'ACCOUNT_SECURITY': return 'Bảo mật tài khoản';
      default: return 'Khác';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={theme.colors.voltageMagenta} />
        <Text style={styles.loadingText}>Đang tải chi tiết yêu cầu...</Text>
      </SafeAreaView>
    );
  }

  if (!ticket) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Không tìm thấy thông tin yêu cầu khiếu nại.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Quay lại</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const statusInfo = getStatusBadge(ticket.status);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{ticket.ticketCode}</Text>
          <Text style={styles.headerSubtitle}>{getCategoryLabel(ticket.category)}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: statusInfo.bg }]}>
          <Text style={[styles.badgeText, { color: statusInfo.text }]}>{statusInfo.label}</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Ticket Information Card */}
          <View style={styles.metaCard}>
            <Text style={styles.subjectText}>{ticket.subject}</Text>
            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={13} color={theme.colors.textSecondary} />
              <Text style={styles.metaText}>
                Gửi lúc: {ticket.createdAt ? new Date(ticket.createdAt).toLocaleString('vi-VN') : ''}
              </Text>
            </View>
            {ticket.assignedTo ? (
              <View style={styles.metaRow}>
                <Ionicons name="shield-checkmark-outline" size={13} color="#2563eb" />
                <Text style={[styles.metaText, { color: '#2563eb', fontWeight: '600' }]}>
                  Cán bộ hỗ trợ: {ticket.assignedTo}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Resolution Result Banner (if RESOLVED) */}
          {ticket.resolutionNote ? (
            <View style={styles.resolvedBanner}>
              <View style={styles.resolvedTitleRow}>
                <Ionicons name="checkmark-circle" size={20} color="#15803d" />
                <Text style={styles.resolvedTitle}>Biên Bản Giải Quyết Từ MyPay</Text>
              </View>
              <Text style={styles.resolvedNote}>{ticket.resolutionNote}</Text>
            </View>
          ) : null}

          {/* Conversation Thread */}
          <Text style={styles.chatSectionTitle}>TRAO ĐỔI VỚI CSKH</Text>
          <View style={styles.chatContainer}>
            {ticket.messages && ticket.messages.map((msg) => {
              const isCust = msg.senderType === 'CUSTOMER';
              return (
                <View
                  key={msg.id}
                  style={[styles.msgWrapper, isCust ? styles.custMsgWrapper : styles.staffMsgWrapper]}
                >
                  <Text style={styles.msgSenderName}>
                    {isCust ? 'Bạn' : `🛡️ ${msg.senderName || 'CSKH MyPay'}`}
                  </Text>
                  <View style={[styles.bubble, isCust ? styles.custBubble : styles.staffBubble]}>
                    <Text style={[styles.msgText, isCust ? styles.custMsgText : styles.staffMsgText]}>
                      {msg.message}
                    </Text>
                  </View>
                  <Text style={styles.msgTime}>
                    {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : ''}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>

        {/* Bottom Reply Bar */}
        <View style={styles.replyBar}>
          <TextInput
            style={styles.replyInput}
            placeholder="Nhập nội dung trao đổi thêm..."
            placeholderTextColor={theme.colors.placeholder}
            value={replyText}
            onChangeText={setReplyText}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!replyText.trim() || sending) && { opacity: 0.5 }]}
            onPress={handleSendReply}
            disabled={!replyText.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Ionicons name="send" size={18} color="#ffffff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  backButton: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#0f172a',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  backBtn: {
    padding: 4,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 15,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  metaCard: {
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 14,
  },
  subjectText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    lineHeight: 22,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  metaText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  resolvedBanner: {
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  resolvedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  resolvedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803d',
  },
  resolvedNote: {
    fontSize: 13,
    color: '#166534',
    lineHeight: 18,
  },
  chatSectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 4,
  },
  chatContainer: {
    gap: 14,
  },
  msgWrapper: {
    maxWidth: '85%',
  },
  custMsgWrapper: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  staffMsgWrapper: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  msgSenderName: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    marginBottom: 3,
    paddingHorizontal: 4,
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  custBubble: {
    backgroundColor: '#0f172a',
    borderBottomRightRadius: 4,
  },
  staffBubble: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderBottomLeftRadius: 4,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 19,
  },
  custMsgText: {
    color: '#ffffff',
  },
  staffMsgText: {
    color: theme.colors.textPrimary,
  },
  msgTime: {
    fontSize: 10,
    color: theme.colors.placeholder,
    marginTop: 3,
    paddingHorizontal: 4,
  },
  replyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: 10,
  },
  replyInput: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 100,
    color: theme.colors.textPrimary,
  },
  sendBtn: {
    backgroundColor: '#0f172a',
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TicketDetailScreen;
