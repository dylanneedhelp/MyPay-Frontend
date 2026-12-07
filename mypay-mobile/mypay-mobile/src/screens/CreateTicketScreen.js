import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';

const CATEGORIES = [
  { key: 'DISBURSEMENT_LOAN', label: 'Giải ngân & Vay vốn', icon: 'cash-outline' },
  { key: 'TRANSACTION_ISSUE', label: 'Nạp / Rút ví', icon: 'swap-horizontal-outline' },
  { key: 'EKYC_VERIFICATION', label: 'Định danh eKYC', icon: 'shield-checkmark-outline' },
  { key: 'INTEREST_AND_FEE', label: 'Lãi suất & Phí', icon: 'calculator-outline' },
  { key: 'ACCOUNT_SECURITY', label: 'Bảo mật tài khoản', icon: 'lock-closed-outline' },
  { key: 'OTHER', label: 'Yêu cầu khác', icon: 'help-circle-outline' },
];

const PRIORITIES = [
  { key: 'LOW', label: 'Thấp' },
  { key: 'MEDIUM', label: 'Bình thường' },
  { key: 'HIGH', label: 'Cao' },
  { key: 'URGENT', label: 'Khẩn cấp' },
];

const CreateTicketScreen = ({ navigation }) => {
  const [category, setCategory] = useState('DISBURSEMENT_LOAN');
  const [priority, setPriority] = useState('MEDIUM');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tiêu đề yêu cầu khiếu nại.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập mô tả chi tiết sự cố bạn đang gặp phải.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await axiosClient.post('/customers/tickets', {
        category,
        priority,
        subject: subject.trim(),
        description: description.trim(),
      });

      if (res.code === 1000 && res.data) {
        Alert.alert(
          'Đã gửi thành công',
          `Yêu cầu của bạn đã được ghi nhận với mã ${res.data.ticketCode}. Đội ngũ CSKH sẽ phản hồi trong thời gian sớm nhất!`,
          [
            {
              text: 'Xem chi tiết',
              onPress: () => navigation.replace('TicketDetail', { ticketId: res.data.id })
            }
          ]
        );
      } else {
        Alert.alert('Lỗi', res.message || 'Không thể tạo yêu cầu, vui lòng thử lại.');
      }
    } catch (error) {
      console.log('Lỗi tạo ticket:', error);
      Alert.alert('Thất bại', error.response?.data?.message || 'Có lỗi xảy ra khi kết nối máy chủ.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tạo Yêu Cầu Khiếu Nại</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Section 1: Danh mục */}
          <Text style={styles.sectionLabel}>1. CHỌN DANH MỤC SỰ CỐ (*)</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat.key;
              return (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.categoryCard, isSelected && styles.categoryCardSelected]}
                  activeOpacity={0.7}
                  onPress={() => setCategory(cat.key)}
                >
                  <Ionicons
                    name={cat.icon}
                    size={20}
                    color={isSelected ? '#000000' : theme.colors.textSecondary}
                  />
                  <Text style={[styles.categoryCardText, isSelected && styles.categoryCardTextSelected]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Section 2: Mức độ ưu tiên */}
          <Text style={styles.sectionLabel}>2. MỨC ĐỘ KHẨN CẤP</Text>
          <View style={styles.priorityRow}>
            {PRIORITIES.map((p) => {
              const isSelected = priority === p.key;
              return (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.priorityChip, isSelected && styles.priorityChipSelected]}
                  onPress={() => setPriority(p.key)}
                >
                  <Text style={[styles.priorityChipText, isSelected && styles.priorityChipTextSelected]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Section 3: Tiêu đề */}
          <Text style={styles.sectionLabel}>3. TIÊU ĐỀ YÊU CẦU (*)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Chưa nhận được tiền giải ngân khoản vay LOAN-001..."
            placeholderTextColor={theme.colors.placeholder}
            value={subject}
            onChangeText={setSubject}
          />

          {/* Section 4: Mô tả chi tiết */}
          <Text style={styles.sectionLabel}>4. NỘI DUNG CHI TIẾT (*)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Mô tả cụ thể thời gian xảy ra sự cố, mã tham chiếu giao dịch hoặc câu hỏi của bạn để CSKH hỗ trợ nhanh nhất..."
            placeholderTextColor={theme.colors.placeholder}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            value={description}
            onChangeText={setDescription}
          />

          {/* Policy Note */}
          <View style={styles.noteBox}>
            <Ionicons name="information-circle-outline" size={18} color="#64748b" />
            <Text style={styles.noteText}>
              Yêu cầu của bạn sẽ được chuyển đến cán bộ thẩm định và kế toán phụ trách. Bạn có thể trao đổi trực tiếp trong mục Chi tiết Ticket.
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
            activeOpacity={0.8}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#000000" />
            ) : (
              <>
                <Ionicons name="paper-plane" size={18} color="#000000" />
                <Text style={styles.submitBtnText}>Gửi Yêu Cầu Hỗ Trợ</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 14,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: theme.colors.surface,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    gap: 6,
  },
  categoryCardSelected: {
    borderColor: '#0f172a',
    backgroundColor: '#d3fb52',
  },
  categoryCardText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  categoryCardTextSelected: {
    color: '#000000',
    fontWeight: '700',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  priorityChipSelected: {
    backgroundColor: '#0f172a',
    borderColor: '#0f172a',
  },
  priorityChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  priorityChipTextSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.textPrimary,
  },
  textArea: {
    minHeight: 120,
    paddingTop: 12,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f1f5f9',
    padding: 12,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
    marginBottom: 20,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d3fb52',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#000000',
  },
});

export default CreateTicketScreen;
