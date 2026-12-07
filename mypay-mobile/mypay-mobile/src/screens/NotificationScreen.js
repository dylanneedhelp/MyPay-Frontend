import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator, StatusBar, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';

const NotificationScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotis, setFilteredNotis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Phân trang
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchNotis = async (pageNumber = 0, isRefresh = false) => {
    if (!hasMore && !isRefresh) return;

    try {
      if (isRefresh) {
        setLoading(true);
        setPage(0);
      } else {
        setLoadingMore(true);
      }

      const res = await axiosClient.get(`/notifications?page=${pageNumber}&size=20`);
      if (res.code === 1000) {
        const newData = res.data.content || [];

        if (isRefresh) {
          setNotifications(newData);
          setFilteredNotis(newData);
        } else {
          setNotifications(prev => [...prev, ...newData]);
          // Nối thêm vào list đang search nếu có search
          setFilteredNotis(prev => [...prev, ...newData].filter(n =>
            n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            n.message.toLowerCase().includes(searchQuery.toLowerCase())
          ));
        }

        // Nếu backend trả về mảng rỗng hoặc ít hơn 20 item -> Đã hết dữ liệu
        if (newData.length < 20) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }
      }
    } catch (error) {
      console.log('Lỗi lấy thông báo:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchNotis(0, true);
  }, []);

  // Hàm load thêm khi cuộn đến cuối (Infinite Scrolling)
  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchNotis(nextPage, false);
    }
  };

  // Local Search để không làm phiền Backend
  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text) {
      const filtered = notifications.filter(item =>
        item.title.toLowerCase().includes(text.toLowerCase()) ||
        item.message.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredNotis(filtered);
    } else {
      setFilteredNotis(notifications);
    }
  };

  const handleReadNotification = async (item) => {
    if (item.isRead) return;
    // Optimistic Update
    setNotifications(prev => prev.map(noti => noti.id === item.id ? { ...noti, isRead: true } : noti));
    setFilteredNotis(prev => prev.map(noti => noti.id === item.id ? { ...noti, isRead: true } : noti));

    try {
      await axiosClient.put(`/notifications/${item.id}/read`);
    } catch (error) { }
  };

  const renderItem = ({ item }) => {
    const isUnread = !item.isRead;
    const isBalanceFluctuation = item.title.includes('Biến động số dư');

    return (
      <TouchableOpacity
        style={[styles.card, isUnread && styles.unreadCard]}
        activeOpacity={0.8}
        onPress={() => handleReadNotification(item)}
      >
        <View style={styles.topRow}>
          <Text style={[styles.title, isUnread && styles.unreadTitle]}>{item.title}</Text>
          {isUnread && <View style={styles.unreadDot} />}
        </View>

        {/* Nếu là biến động số dư, format chữ to và nổi bật hơn */}
        <Text style={[styles.message, isBalanceFluctuation && { color: '#131517', fontWeight: '500' }]}>
          {item.message}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.time}>{new Date(item.createdAt).toLocaleString('vi-VN')}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f5f6" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color="#131517" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hộp thư đến</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* SEARCH BAR CHUẨN GLOW */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#737577" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm thông báo..."
          placeholderTextColor="#b3b5b7"
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')} style={styles.clearBtn}>
            <Ionicons name="close-circle" size={18} color="#b3b5b7" />
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#cc62d5" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filteredNotis}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}         // Bắt sự kiện cuộn tới cuối
          onEndReachedThreshold={0.5}           // Cuộn tới 50% thẻ cuối cùng là gọi API
          ListFooterComponent={                 // Hiện loading nhỏ ở dưới cùng
            loadingMore ? <ActivityIndicator color="#cc62d5" style={{ marginVertical: 16 }} /> : null
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="mail-open-outline" size={48} color="#b3b5b7" />
              <Text style={styles.emptyText}>{searchQuery ? 'Không tìm thấy kết quả phù hợp.' : 'Hiện tại không có thông báo mới.'}</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f5f6' },
  header: {
    height: 60, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', paddingHorizontal: 24, backgroundColor: '#f4f5f6'
  },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#b3b5b7', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#131517', letterSpacing: -0.5 },

  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eaeaea',
    paddingHorizontal: 16,
    height: 48,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#131517', fontWeight: '500' },
  clearBtn: { padding: 4 },

  listContent: { paddingHorizontal: 20, paddingBottom: 40 },

  // Card
  card: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eaeaea',
  },
  unreadCard: {
    backgroundColor: '#ffffff',
    borderColor: '#fef0e8', // Viền cam đào nhạt
    shadowColor: '#41a700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },

  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#737577',
    letterSpacing: -0.2,
    marginRight: 16,
  },
  unreadTitle: {
    color: '#41a700', // Ember Orange
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#41a700',
    marginTop: 4,
  },

  message: {
    fontSize: 15,
    color: '#333537',
    lineHeight: 22,
    marginBottom: 16,
  },

  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f4f5f6',
  },
  time: {
    fontSize: 12,
    color: '#b3b5b7',
    fontWeight: '500',
    letterSpacing: 0.5
  },

  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { textAlign: 'center', color: '#737577', marginTop: 16, fontSize: 14 }
});

export default NotificationScreen;