import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, StatusBar, TextInput, TouchableOpacity, ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import SkeletonLoanCard from '../components/LoanDashboard/SkeletonLoanCard';
import LoanCard from '../components/LoanDashboard/LoanCard';
import LoanBanner from '../components/LoanDashboard/LoanBanner';

const LoanDashboardScreen = ({ navigation }) => {
  const [allApplications, setAllApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 20;

  const fetchApplications = async (pageNumber = 0, isRefresh = false) => {
    if (!hasMore && !isRefresh) return;

    try {
      if (isRefresh) {
        setPage(0);
      } else {
        setLoadingMore(true);
      }

      const res = await axiosClient.get(`/loans/my-applications?page=${pageNumber}&size=${PAGE_SIZE}`);
      
      if (res.code === 1000) {
        let newData = Array.isArray(res.data) ? res.data : (res.data?.content || []);
        newData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        const updatedList = isRefresh ? newData : [...allApplications, ...newData];
        
        setAllApplications(updatedList);
        applySearch(searchQuery, updatedList);

        if (newData.length < PAGE_SIZE) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }
      }
    } catch (error) {
      console.log('Lỗi lấy hồ sơ vay:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchApplications(0, true);
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchApplications(0, true);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchApplications(nextPage, false);
    }
  };

  const getStatusDisplay = (status) => {
    switch(status) {
      case 'APPROVED': return { label: 'ĐÃ DUYỆT', bg: '#e6f4ea', text: '#2e7d32' };
      case 'APPRAISING': return { label: 'ĐANG THẨM ĐỊNH', bg: '#fef0e8', text: '#ec660d' }; 
      case 'PENDING': return { label: 'CHỜ XỬ LÝ', bg: '#fdf5e6', text: '#b07d00' }; 
      case 'REJECTED': return { label: 'TỪ CHỐI', bg: '#fdf2f2', text: '#e83b47' }; 
      case 'CANCELLED': return { label: 'ĐÃ HỦY', bg: theme.colors.background, text: theme.colors.textSecondary }; 
      case 'SIGNED': return { label: 'ĐÃ KÝ', bg: '#defae3', text: '#27ae60' }; 
      case 'ACTIVE': return { label: 'ĐANG VAY', bg: '#fae8ff', text: '#cc62d5' }; 
      default: return { label: status, bg: theme.colors.background, text: theme.colors.textSecondary };
    }
  };

  const applySearch = (query, dataList) => {
    if (!query) {
      setFilteredApplications(dataList);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = dataList.filter(item => {
      const statusLabel = getStatusDisplay(item.status).label.toLowerCase();
      const amountStr = item.requestedAmount ? item.requestedAmount.toString() : '';
      const termStr = item.termMonths ? item.termMonths.toString() : '';
      const purposeStr = (item.purpose || '').toLowerCase();
      
      return statusLabel.includes(lowerQuery) || 
             amountStr.includes(lowerQuery) || 
             termStr.includes(lowerQuery) || 
             purposeStr.includes(lowerQuery);
    });
    setFilteredApplications(filtered);
  };

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    applySearch(text, allApplications);
  };

  const clearSearch = () => {
    setSearchQuery('');
    applySearch('', allApplications);
  };

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Tín dụng</Text>
      </View>

      <LoanBanner navigation={navigation} />

      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Hồ sơ vay gần đây</Text>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={theme.colors.textSecondary} style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Tìm kỳ hạn, số tiền, trạng thái..."
            placeholderTextColor={theme.colors.placeholder}
            value={searchQuery}
            onChangeText={handleSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearBtn} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color={theme.colors.placeholder} />
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <ScrollView contentContainerStyle={styles.flatListContent} showsVerticalScrollIndicator={false}>
            <SkeletonLoanCard />
            <SkeletonLoanCard />
            <SkeletonLoanCard />
          </ScrollView>
        ) : filteredApplications.length === 0 ? (
          <ScrollView 
            contentContainerStyle={styles.emptyContainer}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <Ionicons name="folder-open-outline" size={48} color={theme.colors.placeholder} />
            <Text style={styles.emptyText}>
              {searchQuery ? 'Không tìm thấy hồ sơ nào phù hợp.' : 'Bạn chưa có hồ sơ vay nào.'}
            </Text>
          </ScrollView>
        ) : (
          <FlatList
            data={filteredApplications}
            keyExtractor={(item, index) => item.id?.toString() || index.toString()}
            renderItem={({ item }) => (
              <LoanCard 
                item={item} 
                navigation={navigation} 
                formatCurrency={formatCurrency} 
                getStatusDisplay={getStatusDisplay} 
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.flatListContent}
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
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme.colors.background 
  },
  headerRow: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: theme.colors.textPrimary,
    letterSpacing: -0.5 
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: { 
    fontSize: 18, 
    fontWeight: '700', 
    color: theme.colors.textPrimary, 
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    height: 48,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500' },
  clearBtn: { padding: 4 },
  flatListContent: {
    paddingBottom: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100,
  },
  emptyText: { 
    textAlign: 'center', 
    color: theme.colors.textSecondary, 
    marginTop: 12, 
    fontSize: 14 
  },
});

export default LoanDashboardScreen;