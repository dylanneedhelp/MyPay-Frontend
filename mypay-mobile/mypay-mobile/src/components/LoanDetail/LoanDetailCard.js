import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

const LoanDetailCard = ({ application, formatCurrency, appStatus }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionLabel}>YÊU CẦU BAN ĐẦU</Text>
      <Text style={styles.heroAmount}>{formatCurrency(application.requestedAmount)} đ</Text>

      <View style={[styles.statusBadge, { backgroundColor: appStatus.bg }]}>
        <Text style={[styles.statusText, { color: appStatus.text }]}>{appStatus.label}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <Text style={styles.keyText}>Kỳ hạn trả nợ:</Text>
        <Text style={styles.valText}>{application.termMonths} tháng</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.keyText}>Mục đích vay:</Text>
        <Text style={styles.valText}>{application.purpose}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.keyText}>Ngày gửi yêu cầu:</Text>
        <Text style={styles.valText}>{new Date(application.createdAt).toLocaleDateString('vi-VN')}</Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.keyText}>Người duyệt:</Text>
        <Text style={styles.valText}>{application.approverName || 'Ẩn danh'}</Text>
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
    color: theme.colors.textPrimary,
    letterSpacing: -1,
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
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
  }
});

export default LoanDetailCard;
