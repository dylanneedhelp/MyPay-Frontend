import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import { useAuthStore } from '../../store/useAuthStore';
import { theme } from '../../configs/theme';

const PRESET_APPEAL_REASONS = [
  'Đã hoàn tất tất toán dư nợ xấu CIC và đề nghị giải tỏa',
  'Tài khoản bị khóa nhầm lẫn, tôi không vi phạm chính sách',
  'Cập nhật lại thông tin định danh eKYC / CCCD chính chủ',
  'Yêu cầu xác minh mở khóa tài khoản bảo mật'
];

const LoginForm = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); 
  const [loading, setLoading] = useState(false);

  // State Khiếu nại mở khóa
  const [showAppealModal, setShowAppealModal] = useState(false);
  const [appealIdentifier, setAppealIdentifier] = useState('');
  const [appealFullName, setAppealFullName] = useState('');
  const [appealPhone, setAppealPhone] = useState('');
  const [appealIdCard, setAppealIdCard] = useState('');
  const [appealReason, setAppealReason] = useState(PRESET_APPEAL_REASONS[0]);
  const [appealNote, setAppealNote] = useState('');
  const [appealSubmitting, setAppealSubmitting] = useState(false);
  const [showHelpMenu, setShowHelpMenu] = useState(false);
  
  const loginAction = useAuthStore((state) => state.login);

  const openAppealWithUsername = (id) => {
    setAppealIdentifier(id || username || '');
    setShowAppealModal(true);
  };

  const onLoginPressed = async () => {
    if (!username || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ tài khoản và mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosClient.post('/auth/login', { username, password });
      
      if (response.code === 1000 || response.code === 200) {
        const token = response.data.token || response.data.accessToken; 
        
        // Lưu token vào Store, việc check profile sẽ do AppNavigator tự xử lý ngầm
        await loginAction(token);

      } else {
        Alert.alert('Đăng nhập thất bại', response.message);
      }
    } catch (error) {
      console.log('Lỗi đăng nhập:', error);
      const resData = error.response?.data;
      const errorMsg = resData?.message || 'Không thể kết nối đến máy chủ';
      const isLocked =
        resData?.code === 1027 ||
        resData?.code === 1029 ||
        errorMsg.toLowerCase().includes('khóa') ||
        errorMsg.toLowerCase().includes('vô hiệu');

      if (isLocked) {
        Alert.alert(
          'Tài khoản bị tạm khóa',
          `${errorMsg}\n\nBạn có muốn gửi đơn khiếu nại để Ban Quản trị xem xét mở khóa tài khoản ngay không?`,
          [
            { text: 'Đóng', style: 'cancel' },
            {
              text: 'Gửi khiếu nại',
              onPress: () => openAppealWithUsername(username)
            }
          ]
        );
      } else {
        Alert.alert('Lỗi đăng nhập', errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const onSubmitAppeal = async () => {
    if (!appealIdentifier.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập Tên đăng nhập hoặc SĐT tài khoản bị khóa.');
      return;
    }

    const finalReason = appealNote.trim()
      ? `${appealReason} - Chi tiết: ${appealNote.trim()}`
      : appealReason;

    try {
      setAppealSubmitting(true);
      const res = await axiosClient.post('/customers/tickets/public-appeal', {
        identifier: appealIdentifier.trim(),
        fullName: appealFullName.trim(),
        phoneNumber: appealPhone.trim(),
        idCardNumber: appealIdCard.trim(),
        reason: finalReason
      });

      if (res.code === 1000 || res.code === 200) {
        setShowAppealModal(false);
        setAppealNote('');
        Alert.alert(
          'Gửi khiếu nại thành công',
          `Yêu cầu khiếu nại mở khóa của bạn (Mã: ${res.data?.ticketCode || 'KN-MYPAY'}) đã được chuyển đến Ban Quản trị.\n\nChúng tôi sẽ thẩm tra hồ sơ và mở khóa tài khoản cho bạn trong thời gian sớm nhất.`
        );
      } else {
        Alert.alert('Lỗi', res.message || 'Không thể gửi đơn khiếu nại.');
      }
    } catch (err) {
      console.error('Lỗi gửi khiếu nại mở khóa:', err);
      Alert.alert('Gửi khiếu nại thất bại', err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại sau.');
    } finally {
      setAppealSubmitting(false);
    }
  };

  return (
    <View style={styles.loginCard}>
      <Text style={styles.headline}>Welcome back.</Text>
      <Text style={styles.subHeadline}>Authorize access to your portfolio.</Text>

      {/* INPUT FIELDS */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>USERNAME</Text>
        <View style={styles.inputWrapper}>
          <TextInput 
            style={styles.inputText} 
            placeholder="Enter your username" 
            value={username} 
            onChangeText={setUsername} 
            placeholderTextColor={theme.colors.placeholder}
            autoCapitalize="none"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>PASSWORD</Text>
        <View style={styles.inputWrapper}>
          <TextInput 
            style={styles.inputText} 
            placeholder="Enter your password" 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry={!showPassword} 
            placeholderTextColor={theme.colors.placeholder}
          />
          {/* NÚT BẬT TẮT MẮT MẬT KHẨU */}
          <TouchableOpacity 
            style={styles.eyeBtn} 
            onPress={() => setShowPassword(!showPassword)}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={showPassword ? "eye-outline" : "eye-off-outline"} 
              size={20} 
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* PRIMARY CTA */}
      <TouchableOpacity 
        style={[styles.primaryBtn, loading && styles.disabledBtn]} 
        onPress={onLoginPressed}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.primaryText} size="small" />
        ) : (
          <Text style={styles.primaryBtnText}>LOG IN</Text>
        )}
      </TouchableOpacity>

      {/* SECONDARY GHOST CTA */}
      <TouchableOpacity 
        style={styles.ghostBtn} 
        onPress={() => navigation.navigate('Register')}
        activeOpacity={0.85}
      >
        <Text style={styles.ghostBtnText}>CREATE ACCOUNT</Text>
      </TouchableOpacity>

      {/* EXPANDABLE ACCESS HELP ACCORDION */}
      <View style={styles.helpAccordion}>
        <TouchableOpacity
          style={styles.helpToggleBtn}
          onPress={() => setShowHelpMenu(prev => !prev)}
          activeOpacity={0.7}
        >
          <Text style={styles.helpToggleText}>Gặp sự cố đăng nhập?</Text>
          <Ionicons
            name={showHelpMenu ? "chevron-up" : "chevron-down"}
            size={15}
            color="#666666"
          />
        </TouchableOpacity>

        {showHelpMenu && (
          <View style={styles.helpDropdown}>
            <TouchableOpacity
              style={styles.helpActionItem}
              onPress={() => openAppealWithUsername(username)}
              activeOpacity={0.7}
            >
              <Ionicons name="shield-checkmark-outline" size={17} color="#14151c" style={{ marginRight: 10 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.helpActionTitle}>Khiếu nại tài khoản tạm khóa</Text>
                <Text style={styles.helpActionDesc}>Gửi thông tin xác minh để Ban Quản trị mở khóa</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#999999" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* MODAL KHIẾU NẠI MỞ KHÓA */}
      <Modal
        visible={showAppealModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAppealModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleBox}>
                <View style={styles.modalIconWrap}>
                  <Ionicons name="lock-open-outline" size={20} color="#0f172a" />
                </View>
                <View>
                  <Text style={styles.modalTitle}>Khiếu Nại Mở Khóa Tài Khoản</Text>
                  <Text style={styles.modalSubtitle}>Gửi yêu cầu trực tiếp đến Quản trị viên MyPay</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setShowAppealModal(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={22} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              {/* Field 1: Định danh */}
              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>TÀI KHOẢN / TÊN ĐĂNG NHẬP / SĐT (*)</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Ví dụ: dothibikhoa hoặc 0912345678"
                  value={appealIdentifier}
                  onChangeText={setAppealIdentifier}
                  autoCapitalize="none"
                  placeholderTextColor={theme.colors.placeholder}
                />
              </View>

              {/* Field 2: Họ tên */}
              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>HỌ VÀ TÊN</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Ví dụ: Đỗ Thị Bị Khóa"
                  value={appealFullName}
                  onChangeText={setAppealFullName}
                  placeholderTextColor={theme.colors.placeholder}
                />
              </View>

              {/* Field 3: SĐT liên hệ & CCCD */}
              <View style={styles.modalRow}>
                <View style={[styles.modalFieldGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.modalFieldLabel}>SĐT LIÊN HỆ</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="09xxxxxxxx"
                    value={appealPhone}
                    onChangeText={setAppealPhone}
                    keyboardType="phone-pad"
                    placeholderTextColor={theme.colors.placeholder}
                  />
                </View>
                <View style={[styles.modalFieldGroup, { flex: 1 }]}>
                  <Text style={styles.modalFieldLabel}>SỐ CCCD / CMND</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="12 chữ số CCCD"
                    value={appealIdCard}
                    onChangeText={setAppealIdCard}
                    keyboardType="numeric"
                    placeholderTextColor={theme.colors.placeholder}
                  />
                </View>
              </View>

              {/* Field 4: Chọn lý do nhanh */}
              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>CHỌN LÝ DO KHIẾU NẠI</Text>
                {PRESET_APPEAL_REASONS.map((preset, idx) => {
                  const isSelected = appealReason === preset;
                  return (
                    <TouchableOpacity
                      key={idx}
                      style={[styles.reasonChip, isSelected && styles.reasonChipActive]}
                      onPress={() => setAppealReason(preset)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                        size={18}
                        color={isSelected ? "#0f172a" : "#94a3b8"}
                        style={{ marginRight: 8 }}
                      />
                      <Text style={[styles.reasonChipText, isSelected && styles.reasonChipTextActive]}>
                        {preset}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Field 5: Ghi chú chi tiết */}
              <View style={styles.modalFieldGroup}>
                <Text style={styles.modalFieldLabel}>GIẢI TRÌNH THÊM (NẾU CÓ)</Text>
                <TextInput
                  style={[styles.modalInput, styles.modalTextArea]}
                  placeholder="Mô tả cụ thể căn cứ mở khóa (ví dụ: đã thanh toán xong CIC vào ngày...)"
                  value={appealNote}
                  onChangeText={setAppealNote}
                  multiline={true}
                  numberOfLines={3}
                  placeholderTextColor={theme.colors.placeholder}
                />
              </View>

              {/* Nút gửi */}
              <TouchableOpacity
                style={[styles.submitAppealBtn, appealSubmitting && styles.disabledBtn]}
                onPress={onSubmitAppeal}
                disabled={appealSubmitting}
                activeOpacity={0.85}
              >
                {appealSubmitting ? (
                  <ActivityIndicator color="#ffffff" size="small" />
                ) : (
                  <>
                    <Ionicons name="paper-plane-outline" size={18} color="#ffffff" style={{ marginRight: 8 }} />
                    <Text style={styles.submitAppealBtnText}>GỬI ĐƠN KHIẾU NẠI MỞ KHÓA</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  loginCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  headline: {
    fontSize: 28,
    fontWeight: '800',
    color: '#14151c',
    letterSpacing: -0.7,
    marginBottom: 6,
  },
  subHeadline: {
    fontSize: 14,
    fontWeight: '400',
    color: '#666666',
    marginBottom: 26,
  },
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#666666',
    letterSpacing: 0.8,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 24,
  },
  inputText: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 15,
    color: '#14151c',
    fontWeight: '600',
  },
  eyeBtn: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtn: {
    backgroundColor: '#d3fb52',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  ghostBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  ghostBtnText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  // Trợ giúp đăng nhập Accordion
  helpAccordion: {
    marginTop: 18,
    alignItems: 'center',
  },
  helpToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  helpToggleText: {
    fontSize: 13,
    color: '#666666',
    fontWeight: '500',
  },
  helpDropdown: {
    marginTop: 8,
    width: '100%',
    backgroundColor: '#fafafa',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    padding: 12,
  },
  helpActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  helpActionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#14151c',
  },
  helpActionDesc: {
    fontSize: 11.5,
    color: '#666666',
    marginTop: 2,
  },

  // MODAL STYLES
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    marginBottom: 16,
  },
  modalTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
  },
  modalFieldGroup: {
    marginBottom: 14,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalFieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  modalTextArea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  reasonChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  reasonChipActive: {
    backgroundColor: '#f0fdf4',
    borderColor: '#22c55e',
  },
  reasonChipText: {
    fontSize: 13,
    color: '#475569',
    flex: 1,
  },
  reasonChipTextActive: {
    color: '#15803d',
    fontWeight: '600',
  },
  submitAppealBtn: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  submitAppealBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  }
});

export default LoginForm;
