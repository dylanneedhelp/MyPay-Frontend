import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, StatusBar, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import { TransactionSkeleton } from '../components/TransactionHistory/TransactionSkeleton';
import { TransactionItem } from '../components/TransactionHistory/TransactionItem';
import { TransactionSearchBar } from '../components/TransactionHistory/TransactionSearchBar';

const TransactionHistoryScreen = () => {
  const [allTransactions, setAllTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 20;

  const fetchHistory = async (pageNumber = 0, isRefresh = false) => {
    if (!hasMore && !isRefresh) return;

    try {
      if (isRefresh) {
        setPage(0);
      } else {
        setLoadingMore(true);
      }

      const res = await axiosClient.get(`/payments/history?page=${pageNumber}&size=${PAGE_SIZE}`);
      
      if (res.code === 1000) {
        const newData = res.data.content || [];
        const updatedList = isRefresh ? newData : [...allTransactions, ...newData];
        
        setAllTransactions(updatedList);
        applySearch(searchQuery, updatedList);

        if (newData.length < PAGE_SIZE) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }
      }
    } catch (error) {
      console.log('Lỗi lấy lịch sử:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchHistory(0, true);
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory(0, true);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchHistory(nextPage, false);
    }
  };

  const applySearch = (query, dataList) => {
    if (!query) {
      setFilteredTransactions(dataList);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = dataList.filter(item => {
      const timeStr = new Date(item.createdAt).toLocaleString('vi-VN').toLowerCase();
      const messageStr = (item.message || item.transactionType).toLowerCase();
      return messageStr.includes(lowerQuery) || timeStr.includes(lowerQuery);
    });
    setFilteredTransactions(filtered);
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    applySearch(text, allTransactions);
  };

  const clearSearch = () => {
    setSearchQuery('');
    applySearch('', allTransactions);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Lịch sử giao dịch</Text>
      </View>

      <TransactionSearchBar 
        searchQuery={searchQuery}
        handleSearchChange={handleSearchChange}
        clearSearch={clearSearch}
      />
      
      {loading ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <TransactionSkeleton />
          <TransactionSkeleton />
          <TransactionSkeleton />
          <TransactionSkeleton />
        </ScrollView>
      ) : filteredTransactions.length === 0 ? (
        <ScrollView 
          contentContainerStyle={styles.emptyContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <View style={styles.emptyCard}>
            <Ionicons name="receipt-outline" size={48} color={theme.colors.placeholder} />
            <Text style={styles.emptyText}>
              {searchQuery ? 'Không tìm thấy kết quả phù hợp.' : 'Chưa có giao dịch nào.'}
            </Text>
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={filteredTransactions}
          keyExtractor={(item) => item.transactionId || item.id}
          renderItem={({ item }) => <TransactionItem item={item} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.textPrimary]} tintColor={theme.colors.textPrimary} />
          }
          onEndReached={handleLoadMore}         
          onEndReachedThreshold={0.5}           
          ListFooterComponent={                 
            loadingMore ? (
              <ActivityIndicator color={theme.colors.textPrimary} style={{ marginVertical: 16 }} size="small" />
            ) : null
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
  headerRow: {
    paddingHorizontal: 20,
    paddingTop: 8, 
    paddingBottom: 8,
  },
  headerTitle: { 
    fontSize: 26, 
    fontWeight: '700', 
    color: theme.colors.textPrimary, 
    letterSpacing: -0.5,
  },
  listContent: { 
    paddingHorizontal: 16, 
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  emptyCard: {
    alignItems: 'center',
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
});

export default TransactionHistoryScreen;