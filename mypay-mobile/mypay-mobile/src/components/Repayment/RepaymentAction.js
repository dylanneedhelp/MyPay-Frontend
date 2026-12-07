import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { theme } from '../../configs/theme';

const RepaymentAction = ({ 
  isSubmitDisabled, 
  handlePayment, 
  loading, 
  isInsufficient, 
  fetchingBalance 
}) => {
  return (
    <View style={styles.actionWrapper}>
      <TouchableOpacity 
        style={[styles.btnPrimary, isSubmitDisabled && styles.btnDisabled]} 
        activeOpacity={0.85}
        disabled={isSubmitDisabled}
        onPress={handlePayment}
      >
        {loading ? <ActivityIndicator color={theme.colors.primaryText} /> : <Text style={styles.btnPrimaryText}>XÁC NHẬN THANH TOÁN</Text>}
      </TouchableOpacity>
      
      {/* Cảnh báo không đủ số dư */}
      {isInsufficient && !fetchingBalance && (
        <Text style={styles.warningText}>Số dư ví không đủ. Vui lòng nạp thêm tiền!</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  actionWrapper: { marginTop: 'auto', marginBottom: 20 },
  btnPrimary: {
    backgroundColor: theme.colors.primary, borderRadius: 19, paddingVertical: 16,
    alignItems: 'center',
  },
  btnDisabled: { backgroundColor: theme.colors.placeholder },
  btnPrimaryText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
  warningText: { textAlign: 'center', color: theme.colors.error, fontSize: 13, marginTop: 12, fontWeight: '500' }
});

export default RepaymentAction;
