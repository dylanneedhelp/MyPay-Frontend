import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, FlatList, ActivityIndicator, StatusBar, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import { VIETNAM_BANKS } from '../components/LinkedBank/LinkedBankConstants';
import { BankCard } from '../components/LinkedBank/BankCard';
import { AddBankForm } from '../components/LinkedBank/AddBankForm';
import { BankModal } from '../components/LinkedBank/BankModal';

const { height: screenHeight } = Dimensions.get('window');

const LinkedBankScreen = ({ navigation }) => {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [adding, setAdding] = useState(false);

  // Trạng thái cho Modal chọn ngân hàng
  const [bankModalVisible, setBankModalVisible] = useState(false);
  const [renderBankModal, setRenderBankModal] = useState(false);
  const [searchBankQuery, setSearchBankQuery] = useState('');
  
  // Animation Refs
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(screenHeight)).current;

  const fetchBanks = async () => {
    try {
      const res = await axiosClient.get('/wallets/banks');
      if (res.code === 1000) setBanks(res.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  // Xử lý Animation cho Bottom Sheet
  useEffect(() => {
    if (bankModalVisible) {
      setRenderBankModal(true);
      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(sheetTranslateY, { toValue: 0, speed: 14, bounciness: 4, useNativeDriver: true })
      ]).start();
    } else if (renderBankModal) {
      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(sheetTranslateY, { toValue: screenHeight, duration: 250, useNativeDriver: true })
      ]).start(() => {
        setRenderBankModal(false);
        setSearchBankQuery('');
      });
    }
  }, [bankModalVisible]);

  const handleAddBank = async () => {
    if (!bankCode || !accountNumber || !accountName) {
      Alert.alert('Lỗi', 'Vui lòng điền đủ thông tin ngân hàng'); return;
    }
    setAdding(true);
    try {
      const res = await axiosClient.post('/wallets/banks', { bankCode, accountNumber, accountName });
      if (res.code === 1000) {
        Alert.alert('Thành công', res.data);
        setShowAddForm(false);
        setBankCode(''); setAccountNumber(''); setAccountName('');
        fetchBanks();
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể liên kết thẻ');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteBank = (id) => {
    Alert.alert('Xóa thẻ', 'Bạn có chắc chắn muốn hủy liên kết thẻ này?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đồng ý', style: 'destructive', onPress: async () => {
          try {
            const res = await axiosClient.delete(`/wallets/banks/${id}`);
            if (res.code === 1000) fetchBanks();
          } catch (error) {
            Alert.alert('Lỗi', error.response?.data?.message || 'Xóa thẻ thất bại');
          }
        } 
      }
    ]);
  };

  const handleSetPrimary = (id, isPrimary) => {
    if (isPrimary) return; 
    Alert.alert('Đổi mặc định', 'Sử dụng tài khoản này làm tài khoản giao dịch chính?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đồng ý', onPress: async () => {
          try {
            const res = await axiosClient.put(`/wallets/banks/${id}/primary`);
            if (res.code === 1000) {
              fetchBanks(); 
            }
          } catch (error) {
            Alert.alert('Lỗi', error.response?.data?.message || 'Không thể đổi thẻ mặc định');
          }
        } 
      }
    ]);
  };

  const filteredBanks = VIETNAM_BANKS.filter(bank => 
    bank.code.toLowerCase().includes(searchBankQuery.toLowerCase()) || 
    bank.name.toLowerCase().includes(searchBankQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.circleBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thẻ ngân hàng</Text>
        <TouchableOpacity 
          onPress={() => setShowAddForm(!showAddForm)} 
          style={[styles.circleBtn, showAddForm && styles.circleBtnActive]} 
          activeOpacity={0.8}
        >
          <Ionicons name={showAddForm ? "close" : "add"} size={22} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {showAddForm ? (
          <AddBankForm
            bankCode={bankCode}
            accountNumber={accountNumber}
            setAccountNumber={setAccountNumber}
            accountName={accountName}
            setAccountName={setAccountName}
            adding={adding}
            onAddBank={handleAddBank}
            onOpenModal={() => setBankModalVisible(true)}
          />
        ) : loading ? (
          <View style={styles.loadingWrapper}>
            <ActivityIndicator size="large" color={theme.colors.voltageMagenta} />
          </View>
        ) : (
          <FlatList
            data={banks}
            keyExtractor={(item) => item.linkBankAccountId}
            renderItem={({ item }) => (
              <BankCard 
                item={item} 
                onSetPrimary={handleSetPrimary} 
                onDelete={handleDeleteBank} 
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="card-outline" size={48} color={theme.colors.placeholder} />
                <Text style={styles.emptyText}>Chưa có thẻ ngân hàng nào được liên kết.</Text>
              </View>
            }
          />
        )}
      </View>

      {/* BOTTOM SHEET MODAL CHỌN NGÂN HÀNG */}
      {renderBankModal && (
        <BankModal 
          visible={renderBankModal}
          onClose={() => setBankModalVisible(false)}
          overlayOpacity={overlayOpacity}
          sheetTranslateY={sheetTranslateY}
          searchBankQuery={searchBankQuery}
          setSearchBankQuery={setSearchBankQuery}
          filteredBanks={filteredBanks}
          bankCode={bankCode}
          onSelectBank={(code) => {
            setBankCode(code);
            setBankModalVisible(false);
          }}
        />
      )}

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme.colors.background 
  },
  header: { 
    height: 60,
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    backgroundColor: theme.colors.background,
    marginBottom: 8,
  },
  circleBtn: { 
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.placeholder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleBtnActive: {
    backgroundColor: theme.colors.border,
    borderColor: theme.colors.placeholder,
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: theme.colors.textPrimary,
    letterSpacing: -0.4,
  },
  content: { 
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingBottom: 40,
  },
  loadingWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: 40,
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: 20,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default LinkedBankScreen;