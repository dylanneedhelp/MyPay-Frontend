import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, StatusBar, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import TopUpTab from '../components/TopUpWithdraw/TopUpTab';
import WithdrawTab from '../components/TopUpWithdraw/WithdrawTab';

const TopUpWithdrawScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('TOPUP'); // 'TOPUP' | 'WITHDRAW'

  // TOP-UP STATE
  const [topUpAmount, setTopUpAmount] = useState('');
  const [topUpNote, setTopUpNote] = useState('');

  // WITHDRAW STATE
  const [withdrawAmount, setWithdrawAmount] = useState('');
  
  // SHARED STATE (Banks & Wallet)
  const [banks, setBanks] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [banksRes, walletRes] = await Promise.all([
          axiosClient.get('/wallets/banks'),
          axiosClient.get('/wallets/my-wallet')
        ]);

        if (banksRes.code === 1000) {
          setBanks(banksRes.data || []);
          if (banksRes.data && banksRes.data.length > 0) {
            setSelectedBank(banksRes.data.find(b => b.linkBankAccountIsPrimary) || banksRes.data[0]);
          }
        }
        
        if (walletRes.code === 1000 && walletRes.data) {
          setWalletBalance(walletRes.data.balance || 0);
        }
      } catch (error) {
        console.log('Lỗi lấy dữ liệu giao dịch:', error);
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const formatNumberInput = (text, setter) => {
    const rawValue = text.replace(/\D/g, '');
    const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setter(formattedValue);
  };

  const formatCurrency = (amount) => {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const handleTopUp = async () => {
    if (!selectedBank) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngân hàng nguồn để nạp tiền'); return;
    }
    const rawAmount = Number(topUpAmount.replace(/\./g, ''));
    if (!rawAmount || rawAmount <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ'); return;
    }
    
    setLoadingSubmit(true);
    try {
      const payloadNote = topUpNote || 'Nạp tiền vào ví MyPay';
      const res = await axiosClient.post('/payments/top-up', { 
        amount: rawAmount, 
        note: payloadNote
      });
      
      if (res.code === 1000) {
        const data = res.data; 
        const timeString = data.createdAt 
          ? new Date(data.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute:'2-digit', day:'2-digit', month:'2-digit', year:'numeric' })
          : new Date().toLocaleString('vi-VN');

        navigation.navigate('TransactionResult', {
          status: 'SUCCESS',
          amount: data.amount,
          title: 'Nạp tiền thành công',
          message: data.message || 'Giao dịch nạp tiền đã hoàn tất.',
          time: timeString,
          details: [
            { label: 'Mã giao dịch', value: data.transactionId ? `#${data.transactionId.substring(0, 8).toUpperCase()}` : 'N/A' },
            { label: 'Nguồn tiền', value: data.sourceName || `${selectedBank.linkBankAccountBankCode} - ****${selectedBank.linkBankAccountAccountNumber.slice(-4)}` },
            { label: 'Loại giao dịch', value: 'Nạp tiền vào ví' }
          ]
        });
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể nạp tiền lúc này');
    } finally {
      setLoadingSubmit(false);
    }
  };

  const handleWithdraw = async () => {
    if (!selectedBank) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngân hàng để rút về'); return;
    }
    const rawAmount = Number(withdrawAmount.replace(/\./g, ''));
    if (!rawAmount || rawAmount < 50000) {
      Alert.alert('Lỗi', 'Số tiền rút tối thiểu là 50.000 VND'); return;
    }
    if (rawAmount > walletBalance) {
      Alert.alert('Lỗi', 'Số dư không đủ để thực hiện giao dịch'); return;
    }

    setLoadingSubmit(true);
    try {
      const res = await axiosClient.post('/payments/withdraw', { 
        amount: rawAmount 
      });
      
      if (res.code === 1000) {
        const data = res.data; 
        const timeString = data.createdAt 
          ? new Date(data.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute:'2-digit', day:'2-digit', month:'2-digit', year:'numeric' })
          : new Date().toLocaleString('vi-VN');

        navigation.navigate('TransactionResult', {
          status: 'SUCCESS',
          amount: data.amount,
          title: 'Rút tiền thành công',
          message: data.message || 'Yêu cầu rút tiền của bạn đã được ghi nhận.',
          time: timeString,
          details: [
            { label: 'Mã giao dịch', value: data.transactionId ? `#${data.transactionId.substring(0, 8).toUpperCase()}` : 'N/A' },
            { label: 'Tài khoản đích', value: data.destinationName || `${selectedBank.linkBankAccountBankCode} - ****${selectedBank.linkBankAccountAccountNumber.slice(-4)}` },
            { label: 'Loại giao dịch', value: 'Rút tiền về ngân hàng' }
          ]
        });
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể rút tiền lúc này');
    } finally {
      setLoadingSubmit(false);
    }
  };

  const hasNoBank = banks.length === 0;
  const isBalanceTooLow = walletBalance < 50000;
  
  const disableTopUp = loadingData || hasNoBank;
  const disableWithdraw = loadingData || hasNoBank || isBalanceTooLow;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Giao Dịch Ví</Text>
        <View style={{ width: 38 }} /> 
      </View>

      {/* SEGMENTED TAB SWITCHER */}
      <View style={styles.tabContainer}>
        <View style={styles.tabBackground}>
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'TOPUP' && styles.tabButtonActive]}
            onPress={() => setActiveTab('TOPUP')}
            activeOpacity={0.9}
          >
            <Text style={[styles.tabText, activeTab === 'TOPUP' && styles.tabTextActive]}>Nạp Tiền</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabButton, activeTab === 'WITHDRAW' && styles.tabButtonActive]}
            onPress={() => setActiveTab('WITHDRAW')}
            activeOpacity={0.9}
          >
            <Text style={[styles.tabText, activeTab === 'WITHDRAW' && styles.tabTextActive]}>Rút Tiền</Text>
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          {activeTab === 'TOPUP' && (
            <TopUpTab 
              navigation={navigation}
              loadingData={loadingData}
              hasNoBank={hasNoBank}
              selectedBank={selectedBank}
              topUpAmount={topUpAmount}
              setTopUpAmount={setTopUpAmount}
              topUpNote={topUpNote}
              setTopUpNote={setTopUpNote}
              disableTopUp={disableTopUp}
              loadingSubmit={loadingSubmit}
              handleTopUp={handleTopUp}
              formatNumberInput={formatNumberInput}
            />
          )}

          {activeTab === 'WITHDRAW' && (
            <WithdrawTab 
              navigation={navigation}
              loadingData={loadingData}
              hasNoBank={hasNoBank}
              selectedBank={selectedBank}
              walletBalance={walletBalance}
              formatCurrency={formatCurrency}
              withdrawAmount={withdrawAmount}
              setWithdrawAmount={setWithdrawAmount}
              disableWithdraw={disableWithdraw}
              isBalanceTooLow={isBalanceTooLow}
              loadingSubmit={loadingSubmit}
              handleWithdraw={handleWithdraw}
              formatNumberInput={formatNumberInput}
            />
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, backgroundColor: theme.colors.background },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.placeholder, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, letterSpacing: -0.4 },
  
  tabContainer: { paddingHorizontal: 20, marginBottom: 16, marginTop: 8 },
  tabBackground: { flexDirection: 'row', backgroundColor: theme.colors.border, borderRadius: 12, padding: 4 },
  tabButton: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabButtonActive: { backgroundColor: theme.colors.surface, shadowColor: theme.colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, fontWeight: '600', color: theme.colors.textSecondary },
  tabTextActive: { color: theme.colors.textPrimary, fontWeight: '700' },

  content: { paddingHorizontal: 20, paddingBottom: 40 }
});

export default TopUpWithdrawScreen;