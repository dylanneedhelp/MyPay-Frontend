import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

const RepaymentAmountCard = ({ schedule, totalAmount, formatCurrency }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>SỐ TIỀN CẦN THANH TOÁN</Text>
      <Text style={styles.amountText}>{formatCurrency(totalAmount)} đ</Text>
      <Text style={styles.subText}>Kỳ {schedule.installmentNumber} - Hạn: {new Date(schedule.dueDate).toLocaleDateString('vi-VN')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface, borderRadius: 40, padding: 32,
    alignItems: 'center', marginBottom: 32, borderWidth: 1, borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.05, shadowRadius: 24, elevation: 4,
  },
  label: { fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary, letterSpacing: 0.8, marginBottom: 8 },
  amountText: { fontSize: 40, fontWeight: '900', color: theme.colors.green, letterSpacing: -1, marginBottom: 8 },
  subText: { fontSize: 14, color: theme.colors.textSecondary },
});

export default RepaymentAmountCard;
