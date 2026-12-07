import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import RepaymentAmountCard from '../components/Repayment/RepaymentAmountCard';
import PaymentMethodList from '../components/Repayment/PaymentMethodList';
import RepaymentAction from '../components/Repayment/RepaymentAction';

const RepaymentScreen = ({ route, navigation }) => {
  const { schedule, totalAmount } = route.params;
  
  const [loading, setLoading] = useState(false);
  const [fetchingBalance, setFetchingBalance] = useState(true);
  const [balance, setBalance] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('WALLET'); 

  useEffect(() => {
    fetchWalletBalance();
  }, []);

  const fetchWalletBalance = async () => {
    try {
      const res = await axiosClient.get('/wallets/my-wallet');
      if (res.code === 1000) {
        setBalance(res.data.balance || 0);
      }
    } catch (error) {
      console.log('Lỗi lấy số dư:', error);
    } finally {
      setFetchingBalance(false);
    }
  };

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const isInsufficient = balance < totalAmount;
  const isSubmitDisabled = loading || fetchingBalance || isInsufficient;

  const handlePayment = async () => {
    Alert.alert('Xác nhận', `Thanh toán ${formatCurrency(totalAmount)} đ từ Ví MyPay?`, [
      { text: 'Hủy', style: 'cancel' },
      { 
        text: 'Thanh toán', 
        onPress: async () => {
          setLoading(true);
          try {
            const res = await axiosClient.post(`/loans/schedules/${schedule.repaymentScheduleResponseId}/repay`, {});
            if (res.code === 1000) {
              const data = res.data; 
              
              navigation.navigate('TransactionResult', {
                status: 'PENDING', 
                pollingUrl: `/loans/schedules/${schedule.repaymentScheduleResponseId}/status`, 
                amount: data.amount,
                title: 'Đang xử lý giao dịch',
                message: 'Hệ thống đang tiến hành trừ tiền. Vui lòng không thoát ứng dụng.',
                details: [
                  { label: 'Khoản vay', value: data.destinationName },
                  { label: 'Nguồn tiền', value: 'Ví điện tử MyPay' },
                  { label: 'Loại giao dịch', value: 'Thanh toán nợ tín dụng' }
                ]
              });
            }
          } catch (error) {
            Alert.alert('Lỗi', error.response?.data?.message || 'Giao dịch thất bại.');
          } finally {
            setLoading(false);
          }
        } 
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh Toán Kỳ Vay</Text>
        <View style={{ width: 38 }} /> 
      </View>

      <View style={styles.content}>
        <RepaymentAmountCard 
          schedule={schedule}
          totalAmount={totalAmount}
          formatCurrency={formatCurrency}
        />

        <PaymentMethodList 
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          fetchingBalance={fetchingBalance}
          balance={balance}
          isInsufficient={isInsufficient}
          formatCurrency={formatCurrency}
        />

        <RepaymentAction 
          isSubmitDisabled={isSubmitDisabled}
          handlePayment={handlePayment}
          loading={loading}
          isInsufficient={isInsufficient}
          fetchingBalance={fetchingBalance}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { 
    height: 60, flexDirection: 'row', alignItems: 'center', 
    justifyContent: 'space-between', paddingHorizontal: 20 
  },
  backBtn: { 
    width: 38, height: 38, borderRadius: 19, backgroundColor: theme.colors.surface,
    borderWidth: 1, borderColor: theme.colors.placeholder, justifyContent: 'center', alignItems: 'center'
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary, letterSpacing: -0.3 },
  content: { padding: 20, flex: 1 },
});

export default RepaymentScreen;