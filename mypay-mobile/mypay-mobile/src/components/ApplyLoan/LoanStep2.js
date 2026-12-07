import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Animated, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const LoanStep2 = ({
  occupation,
  setOccupation,
  monthlyIncome,
  setMonthlyIncome,
  formatNumberInput,
  referenceName,
  setReferenceName,
  referencePhone,
  setReferencePhone,
  pickImage,
  incomeProof,
  isSubmitting,
  handleApply
}) => {
  return (
    <Animated.View style={styles.stepContent}>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>CÔNG VIỆC HIỆN TẠI *</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="VD: Nhân viên văn phòng, IT..." 
          value={occupation} 
          onChangeText={setOccupation} 
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>THU NHẬP HÀNG THÁNG (VND) *</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="VD: 50.000.000" 
          value={monthlyIncome} 
          onChangeText={(text) => formatNumberInput(text, setMonthlyIncome)} 
          keyboardType="numeric"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>TÊN NGƯỜI THAM CHIẾU (NGƯỜI THÂN) *</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="Nhập họ và tên người thân" 
          value={referenceName} 
          onChangeText={setReferenceName} 
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>SĐT NGƯỜI THAM CHIẾU *</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="VD: 0912345678" 
          value={referencePhone} 
          onChangeText={setReferencePhone} 
          keyboardType="phone-pad"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>CHỨNG MINH THU NHẬP *</Text>
        <TouchableOpacity style={styles.uploadBtn} activeOpacity={0.7} onPress={pickImage}>
          {incomeProof ? (
            <View style={styles.uploadSuccessBox}>
              <Ionicons name="checkmark-circle" size={24} color={theme.colors.green} />
              <Text style={styles.uploadSuccessText}>Đã đính kèm ảnh chứng từ</Text>
            </View>
          ) : (
            <>
              <Ionicons name="cloud-upload-outline" size={24} color={theme.colors.textSecondary} />
              <Text style={styles.uploadText}>Tải lên Ảnh Bảng lương / Sao kê</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]} 
        onPress={handleApply} 
        disabled={isSubmitting}
        activeOpacity={0.85}
      >
        {isSubmitting ? (
          <ActivityIndicator color={theme.colors.surface} size="small" />
        ) : (
          <Text style={styles.submitBtnText}>GỬI HỒ SƠ THẨM ĐỊNH</Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  stepContent: { flex: 1 },
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary, letterSpacing: 0.8, marginBottom: 8 },
  inputField: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e5e5', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 14, fontSize: 15, color: theme.colors.textPrimary, fontWeight: '600' },
  uploadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fafafa', borderWidth: 1.5, borderColor: '#e5e5e5', borderStyle: 'dashed', borderRadius: 16, paddingVertical: 18 },
  uploadText: { marginLeft: 8, fontSize: 14, color: theme.colors.textSecondary, fontWeight: '500' },
  uploadSuccessBox: { flexDirection: 'row', alignItems: 'center' },
  uploadSuccessText: { marginLeft: 8, fontSize: 14, color: '#10b981', fontWeight: '600' },
  submitBtn: { flexDirection: 'row', backgroundColor: '#d3fb52', borderRadius: 8, paddingVertical: 15, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#000000', fontSize: 15, fontWeight: '700', letterSpacing: 0.5 },
});

export default LoanStep2;
