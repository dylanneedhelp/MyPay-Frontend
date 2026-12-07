import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import { theme } from '../../configs/theme';

const WithdrawForm = ({ navigation }) => {
  const [amount, setAmount] = useState('');
  const [banks, setBanks] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const res = await axiosClient.get('/wallets/banks');
        if (res.code === 1000) {
          setBanks(res.data || []);
          if (res.data && res.data.length > 0) {
            setSelectedBank(res.data.find(b => b.linkBankAccountIsPrimary) || res.data[0]);
          }
        }
      } catch (error) {
        console.log('Lỗi lấy thẻ NH:', error);
      } finally {
        setLoadingBanks(false);
      }
    };
    fetchBanks();
  }, []);


  const handleAmountChange = (text) => {
    const rawValue = text.replace(/\D/g, '');
    const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setAmount(formattedValue);
  };

  const handleWithdraw = async () => {
    if (!selectedBank) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngân hàng để rút về');
      return;
    }
    const rawAmount = Number(amount.replace(/\./g, ''));
    if (!rawAmount || rawAmount <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ');
      return;
    }

    setLoadingSubmit(true);
    try {
      const res = await axiosClient.post('/payments/withdraw', { 
        amount: rawAmount, 
        linkedBankId: selectedBank.linkBankAccountId 
      });
      if (res.code === 1000) {
        const formattedMsg = res.data.replace(/\d+/g, m => m.replace(/\B(?=(\d{3})+(?!\d))/g, "."));
        Alert.alert('Thành công', res.data, [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể rút tiền lúc này');
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Rút về tài khoản</Text>
      {loadingBanks ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={theme.colors.textPrimary} size="small" />
        </View>
      ) : banks.length === 0 ? (
        <View style={styles.emptyBank}>
          <Text style={{color: theme.colors.textSecondary, fontSize: 13}}>Bạn chưa liên kết ngân hàng nào.</Text>
          <TouchableOpacity onPress={() => navigation.navigate('LinkedBank')} activeOpacity={0.8}>
            <Text style={{color: theme.colors.primary, fontWeight: '600', marginTop: 6}}>Liên kết ngay</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.bankSelector}>
          <View style={styles.bankIconBox}>
            <Ionicons name="card-outline" size={20} color={theme.colors.textPrimary} />
          </View>
          <View style={{marginLeft: 12, flex: 1}}>
            <Text style={styles.bankName}>{selectedBank.linkBankAccountBankCode}</Text>
            <Text style={styles.bankNumber}>**** {selectedBank.linkBankAccountAccountNumber.slice(-4)}</Text>
          </View>
        </View>
      )}

      <Text style={styles.label}>Số tiền rút (VND)</Text>
      <TextInput
        style={styles.amountInput}
        placeholder="0"
        value={amount}
        onChangeText={handleAmountChange}
        keyboardType="numeric"
        placeholderTextColor={theme.colors.placeholder}
      />

      <TouchableOpacity 
        style={[styles.primaryBtn, loadingSubmit && styles.disabledBtn]} 
        onPress={handleWithdraw}
        disabled={loadingSubmit}
        activeOpacity={0.85}
      >
        {loadingSubmit ? (
          <ActivityIndicator color={theme.colors.surface} size="small" />
        ) : (
          <Text style={styles.primaryBtnText}>XÁC NHẬN RÚT TIỀN</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 40, 
    padding: 28,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
    elevation: 4,
  },
  label: { 
    fontSize: 12, 
    fontWeight: '600', 
    color: theme.colors.textSecondary, 
    marginBottom: 8, 
    marginTop: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  amountInput: { 
    backgroundColor: theme.colors.background, 
    fontSize: 32, 
    fontWeight: '900', 
    color: '#0f0f0f', 
    padding: 18, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: theme.colors.border, 
    textAlign: 'left', 
    marginBottom: 24,
    letterSpacing: -0.5,
  },
  bankSelector: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: theme.colors.background, 
    padding: 16, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: theme.colors.border 
  },
  bankIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bankName: { 
    fontWeight: '700', 
    fontSize: 15,
    color: theme.colors.textPrimary 
  },
  bankNumber: { 
    fontSize: 13,
    color: theme.colors.textSecondary, 
    marginTop: 2 
  },
  emptyBank: { 
    backgroundColor: theme.colors.background, 
    padding: 20, 
    borderRadius: 20, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: theme.colors.border 
  },
  loadingBox: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 20,
  },
  primaryBtn: {
    backgroundColor: theme.colors.primary, 
    borderRadius: 19, 
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  primaryBtnText: {
    color: theme.colors.primaryText,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  }
});

export default WithdrawForm;
