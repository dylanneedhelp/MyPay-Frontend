import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, ActivityIndicator } from 'react-native';
import axiosClient from '../../api/axiosClient';
import { theme } from '../../configs/theme';

const TopUpForm = ({ navigation }) => {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAmountChange = (text) => {
    const rawValue = text.replace(/\D/g, ''); 
    const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setAmount(formattedValue);
  };

  const handleTopUp = async () => {
    const rawAmount = Number(amount.replace(/\./g, ''));
    if (!rawAmount || isNaN(rawAmount) || rawAmount <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ');
      return;
    }
    setLoading(true);
    try {
      const res = await axiosClient.post('/payments/top-up', { 
        amount: rawAmount, 
        note: note || 'Nạp tiền vào ví MyPay' 
      });
      if (res.code === 1000) {
        const formattedMsg = res.data.replace(/\d+/g, m => m.replace(/\B(?=(\d{3})+(?!\d))/g, "."));
        Alert.alert('Thành công', formattedMsg, [{ text: 'OK', onPress: () => navigation.goBack() }]);
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể nạp tiền lúc này');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Số tiền nạp (VND)</Text>
      <TextInput
        style={styles.amountInput}
        placeholder="0"
        value={amount}
        onChangeText={handleAmountChange}
        keyboardType="numeric"
        placeholderTextColor={theme.colors.placeholder}
      />

      <Text style={styles.label}>Ghi chú (Tùy chọn)</Text>
      <TextInput
        style={styles.noteInput}
        placeholder="Nhập nội dung nạp tiền"
        value={note}
        onChangeText={setNote}
        placeholderTextColor={theme.colors.placeholder}
      />

      <TouchableOpacity 
        style={[styles.primaryBtn, loading && styles.disabledBtn]} 
        onPress={handleTopUp}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.surface} size="small" />
        ) : (
          <Text style={styles.primaryBtnText}>XÁC NHẬN NẠP TIỀN</Text>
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
    letterSpacing: -0.5,
  },
  noteInput: { 
    backgroundColor: theme.colors.background, 
    fontSize: 15, 
    color: theme.colors.textPrimary,
    padding: 16, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: theme.colors.border, 
    marginBottom: 24 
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

export default TopUpForm;
