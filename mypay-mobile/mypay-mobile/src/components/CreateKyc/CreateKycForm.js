import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { TextInput } from 'react-native';
import axiosClient from '../../api/axiosClient';
import { theme } from '../../configs/theme';

const CreateKycForm = ({ navigation }) => {
  const [idCardNumber, setIdCardNumber] = useState('');
  const [frontImage, setFrontImage] = useState(null);
  const [backImage, setBackImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // --- HÀM 1: CHỤP ẢNH TRỰC TIẾP TỪ CAMERA ---
  const takePhoto = async (setImageType) => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert('Quyền truy cập', 'Bạn cần cấp quyền truy cập Camera để chụp ảnh CCCD!');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const selectedUri = result.assets[0].uri;
      if (setImageType === 'FRONT') {
        setFrontImage(selectedUri);
      } else {
        setBackImage(selectedUri);
      }
    }
  };

  // --- HÀM 2: CHỌN ẢNH TỪ THƯ VIỆN ---
  const pickImage = async (setImageType) => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert('Quyền truy cập', 'Bạn cần cấp quyền truy cập thư viện ảnh để tải lên CCCD!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const selectedUri = result.assets[0].uri;
      if (setImageType === 'FRONT') {
        setFrontImage(selectedUri);
      } else {
        setBackImage(selectedUri);
      }
    }
  };

  // --- HÀM 3: HIỂN THỊ MENU LỰA CHỌN ---
  const showImageOptions = (setImageType) => {
    Alert.alert(
      'Tải lên ảnh CCCD',
      'Vui lòng chọn phương thức tải ảnh',
      [
        { text: 'Chụp ảnh trực tiếp', onPress: () => takePhoto(setImageType) },
        { text: 'Chọn từ thư viện', onPress: () => pickImage(setImageType) },
        { text: 'Hủy', style: 'cancel' }
      ]
    );
  };

  const handleKycSubmit = async () => {
    if (!idCardNumber) {
      Alert.alert('Lỗi', 'Vui lòng nhập số CCCD/CMND');
      return;
    }
    if (!frontImage || !backImage) {
      Alert.alert('Lỗi', 'Vui lòng cung cấp đầy đủ ảnh mặt trước và mặt sau CCCD');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('idCardNumber', idCardNumber);

      const localUriFront = frontImage;
      const filenameFront = localUriFront.split('/').pop();
      const matchFront = /\.(\w+)$/.exec(filenameFront);
      const typeFront = matchFront ? `image/${matchFront[1]}` : `image/jpeg`;

      formData.append('frontImage', {
        uri: localUriFront,
        name: filenameFront || 'front_image.jpg',
        type: typeFront,
      });

      const localUriBack = backImage;
      const filenameBack = localUriBack.split('/').pop();
      const matchBack = /\.(\w+)$/.exec(filenameBack);
      const typeBack = matchBack ? `image/${matchBack[1]}` : `image/jpeg`;

      formData.append('backImage', {
        uri: localUriBack,
        name: filenameBack || 'back_image.jpg',
        type: typeBack,
      });

      const res = await axiosClient.post('/customers/kyc', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.code === 1000) {
        Alert.alert('Thành công', res.data, [{ text: 'Đóng', onPress: () => navigation.goBack() }]);
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      console.log('Lỗi eKYC:', error);
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể gửi yêu cầu eKYC');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>

      {/* Banner Hướng dẫn */}
      <View style={styles.banner}>
        <View style={styles.bannerIconBox}>
          <Ionicons name="shield-checkmark" size={16} color="#059669" />
        </View>
        <View style={styles.bannerTextGroup}>
          <Text style={styles.bannerTitle}>BẢO MẬT THÔNG TIN</Text>
          <Text style={styles.bannerText}>Dữ liệu được mã hóa an toàn. Khuyến nghị chụp trực tiếp bằng Camera, đặt thẻ nằm ngang và tránh lóa sáng.</Text>
        </View>
      </View>

      {/* Số CCCD */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>SỐ CCCD / CMND <Text style={styles.asterisk}>*</Text></Text>
        <TextInput
          style={styles.inputField}
          placeholder="Nhập dãy 12 số trên thẻ"
          value={idCardNumber}
          onChangeText={setIdCardNumber}
          keyboardType="numeric"
          maxLength={12}
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      {/* Upload Mặt trước */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>ẢNH MẶT TRƯỚC CCCD <Text style={styles.asterisk}>*</Text></Text>
        <TouchableOpacity style={styles.uploadBox} activeOpacity={0.7} onPress={() => showImageOptions('FRONT')}>
          {frontImage ? (
            <Image source={{ uri: frontImage }} style={styles.previewImage} />
          ) : (
            <>
              <Ionicons name="camera-outline" size={32} color={theme.colors.textSecondary} />
              <Text style={styles.uploadText}>Chạm để chụp hoặc chọn ảnh</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Upload Mặt sau */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>ẢNH MẶT SAU CCCD <Text style={styles.asterisk}>*</Text></Text>
        <TouchableOpacity style={styles.uploadBox} activeOpacity={0.7} onPress={() => showImageOptions('BACK')}>
          {backImage ? (
            <Image source={{ uri: backImage }} style={styles.previewImage} />
          ) : (
            <>
              <Ionicons name="camera-outline" size={32} color={theme.colors.textSecondary} />
              <Text style={styles.uploadText}>Chạm để chụp hoặc chọn ảnh</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Nút Gửi */}
      <TouchableOpacity
        style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
        onPress={handleKycSubmit}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.surface} size="small" />
        ) : (
          <Text style={styles.submitBtnText}>GỬI HỒ SƠ PHÊ DUYỆT</Text>
        )}
      </TouchableOpacity>

    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 40,
    padding: 28,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 3
  },

  // =====================================
  // BẢNG MÀU XANH BẢO MẬT (TRUSTED GREEN)
  // =====================================
  banner: {
    flexDirection: 'row',
    backgroundColor: '#ecfdf5',
    padding: 16,
    borderRadius: 16,
    alignItems: 'flex-start',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#d1fae5'
  },
  bannerIconBox: {
    width: 28, height: 28,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  bannerTextGroup: { flex: 1 },
  bannerTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#059669',
    letterSpacing: 0.5,
    marginBottom: 4
  },
  bannerText: {
    fontSize: 13,
    color: '#064e3b',
    lineHeight: 18
  },

  inputGroup: { marginBottom: 24 },
  inputLabel: { fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary, letterSpacing: 0.8, marginBottom: 8 },
  asterisk: { color: '#EF4444', marginLeft: 4 },
  inputField: { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, color: theme.colors.textPrimary, fontWeight: '500', letterSpacing: 2 },

  uploadBox: {
    height: 180,
    backgroundColor: theme.colors.background,
    borderWidth: 1.5,
    borderColor: theme.colors.placeholder,
    borderStyle: 'dashed',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden'
  },
  uploadText: { marginTop: 12, color: theme.colors.textSecondary, fontWeight: '500', fontSize: 14 },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },

  submitBtn: { backgroundColor: theme.colors.primary, borderRadius: 19, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
});

export default CreateKycForm;
