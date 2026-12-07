import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const PaymentMethodList = ({ 
  paymentMethod, 
  setPaymentMethod, 
  fetchingBalance, 
  balance, 
  isInsufficient, 
  formatCurrency 
}) => {
  return (
    <>
      <Text style={styles.sectionTitle}>Nguồn tiền</Text>

      {/* Phương thức 1: VÍ MYPAY */}
      <TouchableOpacity 
        style={[styles.methodCard, paymentMethod === 'WALLET' && styles.methodActive]} 
        activeOpacity={0.8}
        onPress={() => setPaymentMethod('WALLET')}
      >
        <View style={styles.methodIcon}>
          <Ionicons name="wallet" size={20} color={paymentMethod === 'WALLET' ? theme.colors.green : theme.colors.textSecondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.methodTitle}>Ví điện tử MyPay</Text>
          {fetchingBalance ? (
            <ActivityIndicator size="small" color={theme.colors.primary} style={{ alignSelf: 'flex-start' }} />
          ) : (
            <Text style={[styles.methodSub, isInsufficient && styles.insufficientText]}>
              Số dư: {formatCurrency(balance)} đ
            </Text>
          )}
        </View>
        <Ionicons name={paymentMethod === 'WALLET' ? "checkmark-circle" : "ellipse-outline"} size={24} color={paymentMethod === 'WALLET' ? theme.colors.green : theme.colors.placeholder} />
      </TouchableOpacity>

      {/* Phương thức 2: NGÂN HÀNG (Bị vô hiệu hóa vì bảo trì) */}
      <TouchableOpacity 
        style={[styles.methodCard, styles.methodDisabled]} 
        activeOpacity={1}
        disabled={true}
      >
        <View style={styles.methodIcon}>
          <Ionicons name="card" size={20} color={theme.colors.placeholder} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.methodTitle, { color: theme.colors.placeholder }]}>Ngân hàng liên kết</Text>
          <Text style={styles.methodSub}>Đang bảo trì</Text>
        </View>
        <Ionicons name="lock-closed" size={20} color={theme.colors.placeholder} />
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 16, letterSpacing: -0.3 },
  methodCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.surface,
    borderRadius: 24, padding: 20, marginBottom: 12, borderWidth: 1.5, borderColor: theme.colors.border
  },
  methodActive: { borderColor: theme.colors.green },
  methodDisabled: { opacity: 0.6, backgroundColor: theme.colors.background, borderColor: theme.colors.border },
  methodIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  methodTitle: { fontSize: 15, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 2 },
  methodSub: { fontSize: 13, color: theme.colors.textSecondary },
  insufficientText: { color: theme.colors.error, fontWeight: '500' },
});

export default PaymentMethodList;
