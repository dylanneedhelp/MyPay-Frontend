import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';
import { BankLogo } from './BankLogo';

export const BankCard = ({ item, onSetPrimary, onDelete }) => {
  const maskAccountNumber = (acc) => {
    if (!acc || acc.length < 6) return acc;
    return acc.substring(0, 2) + 'XXX' + acc.substring(acc.length - 3);
  };

  const maskAccountName = (name) => {
    if (!name) return '';
    return name.split(' ').map(word => {
      if (word.length <= 1) return word;
      return word.charAt(0) + '*'.repeat(word.length - 1);
    }).join(' ');
  };

  return (
    <TouchableOpacity 
      style={[styles.card, item.linkBankAccountIsPrimary && styles.cardPrimary]}
      activeOpacity={0.8}
      onPress={() => onSetPrimary(item.linkBankAccountId, item.linkBankAccountIsPrimary)}
    >
      <View style={styles.cardLeft}>
        <View style={styles.iconBox}>
          <BankLogo bankCode={item.linkBankAccountBankCode} size={36} />
        </View>
        <View style={styles.cardInfo}>
          <View style={styles.bankNameRow}>
            <Text style={styles.bankName}>{item.linkBankAccountBankCode}</Text>
            {item.linkBankAccountIsPrimary && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryBadgeText}>MẶC ĐỊNH</Text>
              </View>
            )}
          </View>
          <Text style={styles.bankNum}>{maskAccountNumber(item.linkBankAccountAccountNumber)}</Text>
          <Text style={styles.accName}>{maskAccountName(item.linkBankAccountAccountName)}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.deleteBtn} 
        onPress={() => onDelete(item.linkBankAccountId)}
        activeOpacity={0.7}
      >
        <Ionicons name="trash-outline" size={20} color="#e83b47" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    backgroundColor: theme.colors.surface, 
    padding: 20, 
    borderRadius: 24, 
    marginBottom: 16, 
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.03, 
    shadowRadius: 10,
    elevation: 2 
  },
  cardPrimary: {
    borderColor: theme.colors.green, 
    borderWidth: 1.5,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: {
    marginLeft: 14,
    flex: 1,
  },
  bankNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  bankName: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: theme.colors.textPrimary,
    letterSpacing: -0.2,
  },
  primaryBadge: {
    backgroundColor: '#fef0e8',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  primaryBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#ec660d', 
    letterSpacing: 0.5,
  },
  bankNum: { 
    fontSize: 14, 
    fontWeight: '600',
    color: theme.colors.textPrimary, 
    marginTop: 2,
    letterSpacing: 0.5,
  },
  accName: { 
    fontSize: 12, 
    fontWeight: '600',
    color: theme.colors.textSecondary, 
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#fdf2f2',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
});
