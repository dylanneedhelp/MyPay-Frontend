import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
  RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';

const SupportScreen = ({ navigation }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTickets = async () => {
    try {
      const res = await axiosClient.get('/customers/tickets');
      if (res.code === 1000 && res.data) {
        setTickets(res.data);
      } else {
        setTickets([]);
      }
    } catch (error) {
      console.log('Lỗi tải danh sách khiếu nại:', error);
      setTickets([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchTickets();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTickets();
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

  const renderTicketItem = ({ item }) => {
    const statusInfo = getStatusBadge(item.status);
    return (
      <TouchableOpacity
        style={styles.ticketCard}
        activeOpacity={0.7}
        onPress={() => navigation.navigate('TicketDetail', { ticketId: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>{item.ticketCode}</Text>
            <Text style={styles.categoryText}>• {getCategoryLabel(item.category)}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: statusInfo.bg }]}>
            <Text style={[styles.badgeText, { color: statusInfo.text }]}>{statusInfo.label}</Text>
          </View>
        </View>

        <Text style={styles.subjectText} numberOfLines={2}>{item.subject}</Text>
        <Text style={styles.descSnippet} numberOfLines={2}>{item.description}</Text>

        <View style={styles.cardFooter}>
          <View style={styles.timeBox}>
            <Ionicons name="time-outline" size={14} color={theme.colors.textSecondary} />
            <Text style={styles.timeText}>
              {item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : ''}
            </Text>
          </View>
          <View style={styles.msgCountBox}>
            <Ionicons name="chatbubble-ellipses-outline" size={14} color={theme.colors.voltageMagenta} />
            <Text style={styles.msgCountText}>{item.messageCount || 1} tin nhắn</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hỗ Trợ & Khiếu Nại</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Action Banner */}
      <View style={styles.actionBanner}>
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerTitle}>Bạn gặp sự cố tài chính?</Text>
          <Text style={styles.bannerSubtitle}>Đội ngũ CSKH MyPay sẵn sàng giải quyết 24/7</Text>
        </View>
        <TouchableOpacity
          style={styles.createBtn}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('CreateTicket')}
        >
          <Ionicons name="add-circle" size={18} color="#000000" />
          <Text style={styles.createBtnText}>Gửi Yêu Cầu</Text>
        </TouchableOpacity>
      </View>

      {/* Tickets List */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={theme.colors.voltageMagenta} />
          <Text style={styles.loadingText}>Đang tải danh sách khiếu nại...</Text>
        </View>
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTicketItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="help-buoy-outline" size={54} color={theme.colors.placeholder} />
              <Text style={styles.emptyTitle}>Chưa có khiếu nại nào</Text>
              <Text style={styles.emptyDesc}>
                Khi bạn gặp khó khăn trong giao dịch hoặc giải ngân, hãy bấm "Gửi Yêu Cầu" để được trợ giúp ngay.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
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
    padding: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  actionBanner: {
    backgroundColor: '#0f172a',
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  bannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 3,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d3fb52',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  createBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000000',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 36,
  },
  ticketCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeText: {
    fontFamily: 'monospace',
    fontWeight: '700',
    fontSize: 13,
    color: theme.colors.textPrimary,
  },
  categoryText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginLeft: 6,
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
  subjectText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    lineHeight: 20,
    marginBottom: 6,
  },
  descSnippet: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 10,
  },
  timeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  msgCountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  msgCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.voltageMagenta,
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    marginTop: 14,
  },
  emptyDesc: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
});

export default SupportScreen;
