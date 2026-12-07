import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const WithdrawTab = ({
  navigation,
  loadingData,
  hasNoBank,
  selectedBank,
  walletBalance,
  formatCurrency,
  withdrawAmount,
  setWithdrawAmount,
  disableWithdraw,
  isBalanceTooLow,
  loadingSubmit,
  handleWithdraw,
  formatNumberInput
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>RÚT VỀ TÀI KHOẢN NGÂN HÀNG</Text>
      {loadingData ? (
        <View style={styles.loadingBox}><ActivityIndicator color={theme.colors.textPrimary} size="small" /></View>
      ) : hasNoBank ? (
        <View style={styles.emptyBank}>
          <Text style={{color: theme.colors.textSecondary, fontSize: 13}}>Bạn chưa liên kết ngân hàng nào.</Text>
          <TouchableOpacity onPress={() => navigation.navigate('LinkedBank')} activeOpacity={0.8}>
            <Text style={{color: '#ec660d', fontWeight: '700', marginTop: 8}}>Liên kết thẻ ngay</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.bankSelector}>
          <View style={styles.bankIconBox}>
            <Ionicons name="card-outline" size={20} color={theme.colors.textPrimary} />
          </View>
          <View style={{marginLeft: 12, flex: 1}}>
            <Text style={styles.bankName}>{selectedBank?.linkBankAccountBankCode}</Text>
            <Text style={styles.bankNumber}>**** {selectedBank?.linkBankAccountAccountNumber?.slice(-4)}</Text>
          </View>
        </View>
      )}

      <View style={styles.labelRow}>
        <Text style={styles.label}>SỐ TIỀN RÚT (VND)</Text>
        {!loadingData && (
          <Text style={styles.balanceHint}>Khả dụng: {formatCurrency(walletBalance)} đ</Text>
        )}
      </View>

      <TextInput
        style={[styles.amountInput, { color: disableWithdraw ? theme.colors.placeholder : theme.colors.textPrimary }]} 
        placeholder="0"
        value={withdrawAmount}
        onChangeText={(text) => formatNumberInput(text, setWithdrawAmount)}
        keyboardType="numeric"
        placeholderTextColor={theme.colors.placeholder}
        editable={!disableWithdraw} 
      />

      {isBalanceTooLow && !hasNoBank && (
        <Text style={styles.errorText}>* Số dư ví không đủ 50.000đ để rút tiền.</Text>
      )}

      <TouchableOpacity 
        style={[styles.primaryBtn, (loadingSubmit || disableWithdraw) && styles.disabledBtn]} 
        onPress={handleWithdraw} 
        disabled={loadingSubmit || disableWithdraw} 
        activeOpacity={0.85}
      >
        {loadingSubmit ? <ActivityIndicator color={theme.colors.surface} size="small" /> : <Text style={styles.primaryBtnText}>XÁC NHẬN RÚT TIỀN</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.surface, borderRadius: 40, padding: 28, borderWidth: 1, borderColor: theme.colors.border, shadowColor: theme.colors.shadow, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.04, shadowRadius: 24, elevation: 3 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 12, marginTop: 12 },
  label: { fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary, letterSpacing: 0.8 },
  balanceHint: { fontSize: 12, fontWeight: '600', color: theme.colors.green },
  amountInput: { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 16, padding: 20, fontSize: 36, fontWeight: '900', letterSpacing: -1, marginBottom: 24 },
  errorText: { color: '#e83b47', fontSize: 12, fontWeight: '500', marginTop: -16, marginBottom: 16, marginLeft: 4 },
  bankSelector: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: theme.colors.border, marginBottom: 24, marginTop: 12 },
  bankIconBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, justifyContent: 'center', alignItems: 'center' },
  bankName: { fontWeight: '700', fontSize: 15, color: theme.colors.textPrimary, marginBottom: 2 },
  bankNumber: { fontSize: 13, color: theme.colors.textSecondary, fontWeight: '500' },
  emptyBank: { backgroundColor: theme.colors.background, padding: 20, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border, marginBottom: 24, marginTop: 12 },
  loadingBox: { padding: 20, alignItems: 'center', backgroundColor: theme.colors.background, borderRadius: 16, marginBottom: 24, marginTop: 12 },
  primaryBtn: { backgroundColor: theme.colors.primary, borderRadius: 19, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  disabledBtn: { backgroundColor: theme.colors.placeholder, opacity: 0.5 },
  primaryBtnText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 }
});

export default WithdrawTab;
