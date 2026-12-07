import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import { theme } from '../../configs/theme';

const RequiredStar = () => <Text style={{ color: '#e83b47' }}> *</Text>;

const TransferForm = ({ navigation }) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const handlePhoneChange = (text) => {
    const cleaned = text.replace(/\D/g, ''); 
    setRecipient(cleaned);
  };

  const formatNumberInput = (text, setter) => {
    const rawValue = text.replace(/\D/g, '');
    const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setter(formattedValue);
  };

  const handleTransfer = async () => {
    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;

    if (!recipient || !phoneRegex.test(recipient)) {
      Alert.alert('Lỗi', 'Vui lòng nhập đúng SĐT người nhận (10 số).'); return;
    }
    const rawAmount = Number(amount.replace(/\./g, ''));
    if (!rawAmount || rawAmount < 1000) {
      Alert.alert('Lỗi', 'Số tiền chuyển tối thiểu là 1.000 VND.'); return;
    }

    setLoadingSubmit(true);
    try {
      const res = await axiosClient.post('/payments/transfer', { 
        recipientPhone: recipient, 
        amount: rawAmount, 
        note: note || 'Chuyển tiền qua MyPay' 
      });
      
      if (res.code === 1000) {
        const data = res.data; 
        const timeString = data.createdAt 
          ? new Date(data.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute:'2-digit', day:'2-digit', month:'2-digit', year:'numeric' })
          : new Date().toLocaleString('vi-VN');

        navigation.navigate('TransactionResult', {
          status: 'SUCCESS',
          amount: data.amount,
          title: 'Chuyển tiền thành công',
          message: data.message,
          time: timeString,
          details: [
            { label: 'Mã giao dịch', value: `#${data.transactionId.substring(0, 8).toUpperCase()}` },
            { label: 'Người nhận', value: data.destinationName }, 
            { label: 'Loại giao dịch', value: 'Chuyển khoản nội bộ' }
          ]
        });
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Giao dịch chuyển tiền thất bại');
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.banner}>
        <View style={styles.bannerIconBox}>
          <Ionicons name="shield-checkmark" size={16} color="#059669" />
        </View>
        <View style={styles.bannerTextGroup}>
          <Text style={styles.bannerTitle}>CHUYỂN TIỀN NỘI BỘ MIỄN PHÍ</Text>
          <Text style={styles.bannerText}>Chuyển tiền nhanh tới bạn bè qua Số điện thoại an toàn và hoàn toàn miễn phí.</Text>
        </View>
      </View>

      <Text style={styles.label}>TÀI KHOẢN NGƯỜI NHẬN<RequiredStar/></Text>
      <View style={styles.inputWrapper}>
        <Ionicons name="phone-portrait-outline" size={20} color={theme.colors.placeholder} style={styles.inputIcon} />
        <TextInput
          style={styles.inputFlex}
          placeholder="Nhập SĐT nhận (10 số)"
          value={recipient}
          onChangeText={handlePhoneChange}
          keyboardType="numeric"
          maxLength={10} 
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <Text style={styles.label}>SỐ TIỀN CHUYỂN (VND)<RequiredStar/></Text>
      <TextInput
        style={styles.amountInput}
        placeholder="0"
        value={amount}
        onChangeText={(text) => formatNumberInput(text, setAmount)}
        keyboardType="numeric"
        placeholderTextColor={theme.colors.placeholder}
      />

      <Text style={styles.label}>LỜI NHẮN</Text>
      <TextInput
        style={styles.inputField}
        placeholder="Nhập nội dung chuyển tiền..."
        value={note}
        onChangeText={setNote}
        placeholderTextColor={theme.colors.placeholder}
      />

      <TouchableOpacity 
        style={[styles.primaryBtn, loadingSubmit && styles.disabledBtn]} 
        onPress={handleTransfer} disabled={loadingSubmit} activeOpacity={0.85}
      >
        {loadingSubmit ? <ActivityIndicator color={theme.colors.surface} size="small" /> : <Text style={styles.primaryBtnText}>XÁC NHẬN CHUYỂN TIỀN</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.surface, borderRadius: 40, padding: 28, borderWidth: 1, borderColor: theme.colors.border, shadowColor: theme.colors.shadow, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.04, shadowRadius: 24, elevation: 3 },
  
  banner: { flexDirection: 'row', backgroundColor: '#ecfdf5', padding: 16, borderRadius: 16, alignItems: 'flex-start', marginBottom: 28, borderWidth: 1, borderColor: '#d1fae5' },
  bannerIconBox: { width: 28, height: 28, borderRadius: 8, backgroundColor: theme.colors.surface, justifyContent: 'center', alignItems: 'center', marginRight: 12, shadowColor: '#059669', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 1 },
  bannerTextGroup: { flex: 1 },
  bannerTitle: { fontSize: 11, fontWeight: '700', color: '#059669', letterSpacing: 0.5, marginBottom: 4 },
  bannerText: { fontSize: 13, color: '#064e3b', lineHeight: 18 },

  label: { fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary, marginBottom: 10, letterSpacing: 0.8 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, paddingHorizontal: 16, marginBottom: 24 },
  inputIcon: { marginRight: 10 },
  inputFlex: { flex: 1, paddingVertical: 14, fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500' },
  
  inputField: { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500', marginBottom: 28 },
  amountInput: { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, padding: 20, fontSize: 36, fontWeight: '900', color: theme.colors.textPrimary, letterSpacing: -1, marginBottom: 24 },

  primaryBtn: { backgroundColor: theme.colors.primary, borderRadius: 19, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 }
});

export default TransferForm;
