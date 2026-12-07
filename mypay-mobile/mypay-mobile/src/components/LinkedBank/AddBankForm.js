import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';
import { BankLogo } from './BankLogo';

export const AddBankForm = ({
  bankCode,
  accountNumber,
  setAccountNumber,
  accountName,
  setAccountName,
  adding,
  onAddBank,
  onOpenModal
}) => {
  return (
    <View style={styles.formContainer}>
      <View style={styles.formHeaderRow}>
        <Ionicons name="link-outline" size={24} color={theme.colors.textPrimary} />
        <Text style={styles.formTitle}>Thêm thẻ mới</Text>
      </View>

      {/* DROPDOWN CHỌN NGÂN HÀNG */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>MÃ NGÂN HÀNG *</Text>
        <TouchableOpacity 
          style={styles.dropdownBtn} 
          activeOpacity={0.7} 
          onPress={onOpenModal}
        >
          {bankCode ? (
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <BankLogo bankCode={bankCode} size={20} />
              <Text style={[styles.inputText, { marginLeft: 8 }]}>{bankCode}</Text>
            </View>
          ) : (
            <Text style={[styles.inputText, { color: theme.colors.placeholder }]}>Chọn ngân hàng liên kết</Text>
          )}
          <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>SỐ TÀI KHOẢN</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="Nhập số tài khoản" 
          value={accountNumber} 
          onChangeText={setAccountNumber} 
          keyboardType="numeric"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>TÊN CHỦ THẺ</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="VIET HOA KHONG DAU" 
          value={accountName} 
          onChangeText={setAccountName} 
          autoCapitalize="characters"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <TouchableOpacity 
        style={[styles.submitBtn, adding && styles.submitBtnDisabled]} 
        onPress={onAddBank} 
        disabled={adding}
        activeOpacity={0.85}
      >
        {adding ? (
          <ActivityIndicator color={theme.colors.surface} size="small" />
        ) : (
          <Text style={styles.submitBtnText}>LIÊN KẾT NGAY</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: { 
    backgroundColor: theme.colors.surface, 
    padding: 28, 
    borderRadius: 40,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 3,
  },
  formHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  formTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: theme.colors.textPrimary,
    marginLeft: 10,
    letterSpacing: -0.5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  inputField: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: theme.colors.textPrimary,
    fontWeight: '500',
  },
  dropdownBtn: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: theme.colors.background, 
    borderWidth: 1, 
    borderColor: theme.colors.border, 
    borderRadius: 8, 
    paddingHorizontal: 16, 
    paddingVertical: 14 
  },
  inputText: { 
    fontSize: 15, 
    color: theme.colors.textPrimary, 
    fontWeight: '500' 
  },
  submitBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 19,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: theme.colors.primaryText,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
