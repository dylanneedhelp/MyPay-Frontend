import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const ScheduleListCard = ({ schedules, formatCurrency, navigation }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionLabel}>LỊCH TRẢ NỢ</Text>
      
      <View style={styles.scheduleList}>
        {schedules.map((item, index) => {
          const firstUnpaidIndex = schedules.findIndex(s => s.status !== 'PAID');
          const isPayable = index === firstUnpaidIndex;

          let rowStatusColor = theme.colors.textPrimary;
          let rowStatusText = 'CHƯA ĐÓNG';
          if (item.status === 'PAID') {
            rowStatusColor = theme.colors.green;
            rowStatusText = 'ĐÃ ĐÓNG';
          } else if (item.status === 'OVERDUE') {
            rowStatusColor = theme.colors.error;
            rowStatusText = 'QUÁ HẠN';
          } else if (item.status === 'PROCESSING') {
            rowStatusColor = theme.colors.warning;
            rowStatusText = 'ĐANG XỬ LÝ';
          }

          return (
            <TouchableOpacity 
              key={item.repaymentScheduleResponseId} 
              style={[styles.scheduleRow, index === schedules.length - 1 && { borderBottomWidth: 0 }]}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('ScheduleDetail', { schedule: item, isPayable })}
            >
              <View style={styles.scheduleLeft}>
                <Text style={styles.schedulePeriod}>Kỳ {item.installmentNumber}</Text>
                <Text style={styles.scheduleDate}>{new Date(item.dueDate).toLocaleDateString('vi-VN')}</Text>
              </View>
              
              <View style={styles.scheduleRight}>
                <Text style={styles.scheduleMoney}>{formatCurrency(item.principalDue + item.interestDue + item.penaltyFee)} đ</Text>
                <Text style={[styles.scheduleStatus, { color: rowStatusColor }]}>{rowStatusText}</Text>
              </View>
              
              <Ionicons name="chevron-forward" size={16} color={theme.colors.placeholder} style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 40,
    padding: 28,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.03,
    shadowRadius: 16,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 11, 
    fontWeight: '700', 
    color: theme.colors.textSecondary, 
    letterSpacing: 1,
    marginBottom: 12,
  },
  scheduleList: {
    marginTop: 8,
  },
  scheduleRow: {
    flexDirection: 'row', 
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1, 
    borderBottomColor: theme.colors.background, 
    paddingVertical: 14, 
  },
  scheduleLeft: { flex: 1 },
  scheduleRight: { alignItems: 'flex-end', justifyContent: 'center' },
  schedulePeriod: { fontSize: 14, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 },
  scheduleDate: { fontSize: 12, color: theme.colors.textSecondary, fontWeight: '500' },
  scheduleMoney: { fontSize: 15, fontWeight: '800', color: theme.colors.textPrimary, letterSpacing: -0.3, marginBottom: 2 },
  scheduleStatus: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
});

export default ScheduleListCard;
