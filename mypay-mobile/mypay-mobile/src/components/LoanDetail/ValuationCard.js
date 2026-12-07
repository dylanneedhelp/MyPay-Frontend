import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

const ValuationCard = ({ valuation, formatCurrency }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionLabel}>KẾT QUẢ THẨM ĐỊNH</Text>
      <Text style={[styles.heroAmount, { color: theme.colors.green }]}>{formatCurrency(valuation.approvedAmount)} đ</Text>
      <Text style={styles.subAmountText}>Hạn mức tín dụng được cấp</Text>

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <Text style={styles.keyText}>Lãi suất áp dụng:</Text>
        <Text style={styles.valHighlight}>{valuation.appliedInterestRate}% / năm</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.keyText}>Người thẩm định:</Text>
        <Text style={styles.valText}>{valuation.appraiserName || 'Ẩn danh'}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.keyText}>Ghi chú từ hệ thống:</Text>
        <Text style={styles.valText}>{valuation.notes || 'Hồ sơ đạt chuẩn'}</Text>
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
  heroAmount: {
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 12,
  },
  subAmountText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginTop: -8,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  keyText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
    marginRight: 16,
  },
  valText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.textPrimary,
    fontWeight: '600',
    textAlign: 'right',
    lineHeight: 20,
  },
  valHighlight: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.green,
    fontWeight: '800',
    textAlign: 'right'
  },
});

export default ValuationCard;
