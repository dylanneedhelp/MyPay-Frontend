import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { theme } from '../../configs/theme';

export const TransactionItem = ({ item }) => {
  const isIncome = item.transactionType === 'TOP_UP' || item.transactionType === 'LOAN_DISBURSEMENT';

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const getStatusStyle = (status) => {
    if (status === 'SUCCESS') return { bg: theme.colors.background, text: theme.colors.textSecondary, label: 'THÀNH CÔNG' }; 
    if (status === 'PENDING') return { bg: '#fef0e8', text: '#ec660d', label: 'ĐANG XỬ LÝ' }; 
    return { bg: '#fdf2f2', text: '#e83b47', label: 'THẤT BẠI' }; 
  };

  const statusStyle = getStatusStyle(item.status);

  return (
    <View style={styles.card}>
      {/* TITLE & STATUS */}
      <View style={styles.topRow}>
        <Text style={styles.itemTitle}>{item.message || item.transactionType}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[styles.statusText, { color: statusStyle.text }]}>
            {statusStyle.label}
          </Text>
        </View>
      </View>
      
      {/* AMOUNT & BALANCE */}
      <View style={styles.middleRow}>
        <Text style={[styles.itemAmount, { color: isIncome ? theme.colors.green : theme.colors.textPrimary }]}>
          {isIncome ? '+' : '-'}{formatCurrency(item.amount)} đ
        </Text>
        
        {item.status === 'SUCCESS' && item.preBalance != null && item.postBalance != null && (
          <View style={styles.balanceInfoBox}>
            <Text style={styles.balanceText}>Số dư trước:  <Text style={styles.balanceValue}>{formatCurrency(item.preBalance)} đ</Text></Text>
            <Text style={styles.balanceText}>Số dư sau:    <Text style={styles.balanceValue}>{formatCurrency(item.postBalance)} đ</Text></Text>
          </View>
        )}
      </View>

      {/* TIME & ID */}
      <View style={styles.bottomRow}>
        <Text style={styles.itemDate}>
          {new Date(item.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute:'2-digit', day:'2-digit', month:'2-digit', year:'numeric' })}
        </Text>
        <Text style={styles.transactionId}>
          #{item.transactionId ? item.transactionId.substring(0, 8).toUpperCase() : 'N/A'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface, 
    padding: 16, 
    borderRadius: 20, 
    marginBottom: 12, 
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03, 
    shadowRadius: 10, 
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12, 
  },
  itemTitle: { 
    flex: 1,
    fontSize: 14, 
    fontWeight: '700', 
    color: theme.colors.textPrimary, 
    marginRight: 12,
    lineHeight: 20, 
    letterSpacing: -0.2,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4, 
  },
  statusText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  middleRow: {
    marginBottom: 12, 
  },
  itemAmount: {
    fontSize: 24, 
    fontWeight: '900', 
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  balanceInfoBox: {
    flexDirection: 'column', 
    gap: 2, 
  },
  balanceText: {
    fontSize: 12,
    color: theme.colors.textSecondary, 
    fontWeight: '400',
  },
  balanceValue: {
    color: theme.colors.textPrimary, 
    fontWeight: '600',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12, 
    borderTopWidth: 1,
    borderTopColor: theme.colors.background, 
  },
  itemDate: { 
    fontSize: 11, 
    color: theme.colors.placeholder, 
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  transactionId: {
    fontSize: 11,
    color: theme.colors.placeholder,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', 
    fontWeight: '600',
  }
});
