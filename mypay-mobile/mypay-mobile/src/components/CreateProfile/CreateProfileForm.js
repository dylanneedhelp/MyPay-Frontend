import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, TextInput, ActivityIndicator, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import { useAuthStore } from '../../store/useAuthStore';
import { theme } from '../../configs/theme';

const GENDER_OPTIONS = [
  { label: 'Nam', value: 'Male' },
  { label: 'Nữ', value: 'Female' },
  { label: 'Khác', value: 'Other' }
];

const RequiredStar = () => <Text style={{ color: '#e83b47' }}> *</Text>;

const CreateProfileForm = ({ navigation, defaultName }) => {
  const [currentStep, setCurrentStep] = useState(1);

  const [fullName, setFullName] = useState(defaultName || '');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dob, setDob] = useState(''); 
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  
  const logoutAction = useAuthStore((state) => state.logout);

  const handleDobChange = (text) => {
    let cleaned = text.replace(/\D/g, ''); 
    if (cleaned.length > 8) cleaned = cleaned.slice(0, 8);
    
    let formatted = cleaned;
    if (cleaned.length >= 5) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4)}`;
    } else if (cleaned.length >= 3) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    }
    setDob(formatted);
  };

  const handlePhoneChange = (text) => {
    const cleaned = text.replace(/\D/g, '');
    setPhoneNumber(cleaned);
  };

  const handleNextStep = () => {
    const nameTrimmed = fullName.trim();
    if (!nameTrimmed || nameTrimmed.length < 2 || nameTrimmed.length > 50) {
      Alert.alert('Lỗi', 'Họ và tên phải từ 2 đến 50 ký tự.');
      return;
    }

    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    if (!phoneRegex.test(phoneNumber)) {
      Alert.alert('Lỗi', 'Số điện thoại không hợp lệ (Gồm 10 số, bắt đầu bằng 0).');
      return;
    }

    const dobRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/;
    if (!dobRegex.test(dob)) {
      Alert.alert('Lỗi', 'Ngày sinh không hợp lệ. Vui lòng nhập chuẩn DD/MM/YYYY.');
      return;
    }

    setCurrentStep(2);
  };

  const handleBackStep = () => {
    setCurrentStep(1);
  };

  const handleCreateProfile = async () => {
    if (!gender || !address.trim()) {
      Alert.alert('Lỗi', 'Vui lòng chọn giới tính và nhập địa chỉ hiện tại.');
      return;
    }

    setLoading(true);
    try {
      const [day, month, year] = dob.split('/');
      const formattedDobForApi = `${year}-${month}-${day}`;

      const res = await axiosClient.post('/customers/profile', {
        fullName: fullName.trim(),
        phoneNumber,
        dob: formattedDobForApi,
        gender,
        address: address.trim()
      });

      if (res.code === 1000) {
        Alert.alert('Thành công', 'Khởi tạo hồ sơ và mở ví thành công!', [
          { text: 'Tiếp tục', onPress: () => navigation.replace('MainTabs') }
        ]);
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể tạo hồ sơ lúc này');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAction(); 
  };

  return (
    <View style={styles.profileCard}>
      {currentStep === 2 && (
        <TouchableOpacity onPress={handleBackStep} style={styles.backStepBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      )}

      <Text style={styles.headline}>Hoàn thành hồ sơ.</Text>
      <Text style={styles.subHeadline}>Cập nhật thông tin để sử dụng ví MyPay.</Text>

      {/* STEPPER */}
      <View style={styles.stepperContainer}>
        <View style={styles.stepperRow}>
          <View style={[styles.stepCircle, currentStep > 1 || currentStep === 1 ? styles.stepCircleActive : null]}>
            {currentStep > 1 ? <Ionicons name="checkmark" size={16} color={theme.colors.surface} /> : <Text style={styles.stepTextActive}>1</Text>}
          </View>
          <View style={[styles.stepLine, currentStep === 2 && styles.stepLineActive]} />
          <View style={[styles.stepCircle, currentStep === 2 ? styles.stepCircleActive : styles.stepCircleInactive]}>
            <Text style={currentStep === 2 ? styles.stepTextActive : styles.stepTextInactive}>2</Text>
          </View>
        </View>
        <View style={styles.stepperLabels}>
          <Text style={[styles.stepLabel, styles.stepLabelActive]}>Cơ bản</Text>
          <Text style={[styles.stepLabel, currentStep === 2 ? styles.stepLabelActive : styles.stepLabelInactive]}>Bổ sung</Text>
        </View>
      </View>

      {/* BƯỚC 1: THÔNG TIN CƠ BẢN */}
      {currentStep === 1 && (
        <Animated.View style={styles.stepContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>HỌ VÀ TÊN<RequiredStar/></Text>
            <View style={styles.inputWrapper}>
              <TextInput 
                style={styles.inputText} 
                placeholder="Nhập họ tên đầy đủ" 
                value={fullName} 
                onChangeText={setFullName} 
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>SỐ ĐIỆN THOẠI<RequiredStar/></Text>
            <View style={styles.inputWrapper}>
              <TextInput 
                style={styles.inputText} 
                placeholder="VD: 0912345678" 
                value={phoneNumber} 
                onChangeText={handlePhoneChange} 
                keyboardType="numeric"
                maxLength={10}
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>NGÀY SINH<RequiredStar/></Text>
            <View style={styles.inputWrapper}>
              <TextInput 
                style={styles.inputText} 
                placeholder="DD/MM/YYYY (VD: 25/08/2004)" 
                value={dob} 
                onChangeText={handleDobChange} 
                keyboardType="numeric"
                maxLength={10}
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleNextStep} activeOpacity={0.85}>
            <Text style={styles.primaryBtnText}>TIẾP TỤC</Text>
            <Ionicons name="arrow-forward" size={18} color={theme.colors.surface} style={{ marginLeft: 8 }} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.ghostBtn} onPress={handleLogout} activeOpacity={0.85}>
            <Text style={styles.ghostBtnText}>ĐĂNG XUẤT TÀI KHOẢN KHÁC</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* BƯỚC 2: THÔNG TIN BỔ SUNG */}
      {currentStep === 2 && (
        <Animated.View style={styles.stepContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>GIỚI TÍNH<RequiredStar/></Text>
            <View style={styles.genderRow}>
              {GENDER_OPTIONS.map((option, index) => {
                const isSelected = gender === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.genderOption,
                      isSelected && styles.genderOptionSelected,
                      index === 0 && { marginLeft: 0 },
                      index === GENDER_OPTIONS.length - 1 && { marginRight: 0 }
                    ]}
                    onPress={() => setGender(option.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.genderText, isSelected && styles.genderTextSelected]}>
                      {option.label.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ĐỊA CHỈ<RequiredStar/></Text>
            <View style={styles.inputWrapper}>
              <TextInput 
                style={styles.inputText} 
                placeholder="Nhập địa chỉ hiện tại" 
                value={address} 
                onChangeText={setAddress} 
                placeholderTextColor={theme.colors.placeholder}
              />
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.primaryBtn, loading && styles.disabledBtn]} 
            onPress={handleCreateProfile} disabled={loading} activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color={theme.colors.surface} size="small" /> : <Text style={styles.primaryBtnText}>HOÀN TẤT TẠO HỒ SƠ</Text>}
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  profileCard: { 
    backgroundColor: theme.colors.surface, 
    borderRadius: 40, 
    padding: 32, 
    borderWidth: 1, 
    borderColor: theme.colors.border, 
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 16 }, 
    shadowOpacity: 0.06, 
    shadowRadius: 32, 
    elevation: 6, 
    position: 'relative' 
  },
  backStepBtn: { 
    position: 'absolute', 
    top: 32, 
    right: 32, 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    backgroundColor: theme.colors.background, 
    justifyContent: 'center', 
    alignItems: 'center', 
    zIndex: 10 
  },
  headline: { 
    fontSize: 32, 
    fontWeight: '700', 
    color: theme.colors.textPrimary, 
    letterSpacing: -0.72, 
    marginBottom: 8 
  },
  subHeadline: { 
    fontSize: 14, 
    fontWeight: '400', 
    color: theme.colors.textSecondary, 
    marginBottom: 24, 
    lineHeight: 20 
  },
  stepperContainer: { marginBottom: 32, paddingHorizontal: 10 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  stepCircle: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
  stepCircleActive: { backgroundColor: theme.colors.primary },
  stepCircleInactive: { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border },
  stepTextActive: { color: theme.colors.surface, fontSize: 14, fontWeight: '700' },
  stepTextInactive: { color: theme.colors.placeholder, fontSize: 14, fontWeight: '700' },
  stepLine: { flex: 1, height: 3, backgroundColor: theme.colors.background, marginHorizontal: -2, zIndex: 1 },
  stepLineActive: { backgroundColor: theme.colors.primary },
  stepperLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  stepLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center', width: 60 },
  stepLabelActive: { color: theme.colors.textPrimary },
  stepLabelInactive: { color: theme.colors.placeholder },
  stepContent: { flex: 1 },
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 11, fontWeight: '600', color: theme.colors.textSecondary, letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8 },
  inputText: { flex: 1, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500' },
  genderRow: { flexDirection: 'row', justifyContent: 'space-between' },
  genderOption: { flex: 1, backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', marginHorizontal: 4 },
  genderOptionSelected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  genderText: { fontSize: 13, fontWeight: '600', color: theme.colors.textSecondary, letterSpacing: 0.5 },
  genderTextSelected: { color: theme.colors.surface },
  primaryBtn: { flexDirection: 'row', backgroundColor: theme.colors.primary, borderRadius: 19, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { color: theme.colors.surface, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
  ghostBtn: { backgroundColor: theme.colors.surface, borderWidth: 1.5, borderColor: theme.colors.textPrimary, borderRadius: 19, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  ghostBtnText: { color: theme.colors.textPrimary, fontSize: 14, fontWeight: '600', letterSpacing: 0.5 }
});

export default CreateProfileForm;
