import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

const ScheduleDetailCard = ({ schedule, totalAmount, formatCurrency }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>THÔNG TIN THANH TOÁN</Text>
      
      <View style={styles.row}>
        <Text style={styles.keyText}>Hạn thanh toán:</Text>
        <Text style={styles.valText}>{new Date(schedule.dueDate).toLocaleDateString('vi-VN')}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.keyText}>Trạng thái:</Text>
        <Text style={[styles.valHighlight, schedule.status === 'PAID' ? {color: theme.colors.green} : {color: theme.colors.warning}]}>
          {schedule.status}
        </Text>
      </View>
      
      {schedule.paidAt && (
        <View style={styles.row}>
          <Text style={styles.keyText}>Ngày đã đóng:</Text>
          <Text style={styles.valText}>{new Date(schedule.paidAt).toLocaleDateString('vi-VN')}</Text>
        </View>
      )}

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.keyText}>Tiền gốc:</Text>
        <Text style={styles.valText}>{formatCurrency(schedule.principalDue)} đ</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.keyText}>Tiền lãi:</Text>
        <Text style={styles.valText}>{formatCurrency(schedule.interestDue)} đ</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.keyText}>Phí phạt trễ hạn:</Text>
        <Text style={styles.valText}>{formatCurrency(schedule.penaltyFee)} đ</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.totalKeyText}>Tổng cộng:</Text>
        <Text style={styles.totalValText}>{formatCurrency(totalAmount)} đ</Text>
      </View>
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
    fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary, letterSpacing: 0.8,
    marginBottom: 20,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  keyText: { fontSize: 15, color: theme.colors.textSecondary },
  valText: { fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500' },
  valHighlight: { fontSize: 15, fontWeight: '700' },
  divider: { height: 1, backgroundColor: theme.colors.background, marginVertical: 16 },
  totalKeyText: { fontSize: 16, fontWeight: '600', color: theme.colors.textPrimary },
  totalValText: { fontSize: 24, fontWeight: '900', color: theme.colors.green, letterSpacing: -0.5 },
});

export default ScheduleDetailCard;
