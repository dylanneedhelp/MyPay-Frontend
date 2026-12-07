import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const LoanCard = ({ item, navigation, formatCurrency, getStatusDisplay }) => {
  const statusObj = getStatusDisplay(item.status);

  return (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.8}
      onPress={() => navigation.navigate('LoanDetail', { application: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.loanAmount}>{formatCurrency(item.requestedAmount)} đ</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusObj.bg }]}>
          <Text style={[styles.statusText, { color: statusObj.text }]}>{statusObj.label}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.loanDetail}>
          <Text style={styles.detailLabel}>Kỳ hạn: </Text>{item.termMonths} tháng
        </Text>
        <Text style={styles.loanDetail} numberOfLines={1}>
          <Text style={styles.detailLabel}>Mục đích: </Text>{item.purpose}
        </Text>
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.loanDate}>Ngày tạo: {new Date(item.createdAt).toLocaleDateString('vi-VN')}</Text>
        <Ionicons name="chevron-forward" size={16} color={theme.colors.placeholder} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface, 
    borderRadius: 20, 
    padding: 20, 
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.03, 
    shadowRadius: 10, 
    elevation: 2,
  },
  cardHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start', 
    marginBottom: 16,
  },
  loanAmount: { 
    fontSize: 22, 
    fontWeight: '800', 
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
  },
  statusBadge: { 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 6 
  },
  statusText: { 
    fontSize: 10, 
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  cardBody: {
    marginBottom: 16,
  },
  loanDetail: { 
    fontSize: 14, 
    color: theme.colors.textPrimary, 
    fontWeight: '500',
    marginBottom: 6,
  },
  detailLabel: {
    color: theme.colors.textSecondary,
    fontWeight: '400',
  },
  bottomRow: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.background, 
  },
  loanDate: { 
    fontSize: 12, 
    color: theme.colors.placeholder, 
    fontWeight: '500',
  },
});

export default LoanCard;
