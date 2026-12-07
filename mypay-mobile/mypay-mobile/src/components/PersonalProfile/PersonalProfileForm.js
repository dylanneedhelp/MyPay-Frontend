import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, TextInput, ActivityIndicator, Animated, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../../configs/theme';

const GENDER_OPTIONS = [
  { label: 'Nam', value: 'Male' },
  { label: 'Nữ', value: 'Female' },
  { label: 'Khác', value: 'Other' }
];

export const SkeletonProfile = () => {
  const fadeAnim = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0.3, duration: 800, useNativeDriver: true })
      ])
    ).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
      <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: theme.colors.border, alignSelf: 'center', marginBottom: 20 }} />
      {Array.from({ length: 4 }).map((_, i) => (
        <View key={i} style={{ marginBottom: 24 }}>
          <View style={{ width: 100, height: 12, backgroundColor: theme.colors.border, marginBottom: 8, borderRadius: 4 }} />
          <View style={{ width: '100%', height: 48, backgroundColor: theme.colors.background, borderRadius: 8 }} />
        </View>
      ))}
    </Animated.View>
  );
};

const PersonalProfileForm = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dob, setDob] = useState(''); 
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  
  const [serverAvatarUrl, setServerAvatarUrl] = useState(null); 
  const [avatarUri, setAvatarUri] = useState(null); 
  
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axiosClient.get('/customers/customer-profile');
        if (res.code === 1000 && res.data) {
          setFullName(res.data.fullName || '');
          setPhoneNumber(res.data.phoneNumber || '');
          setGender(res.data.gender || '');
          setAddress(res.data.address || '');
          setServerAvatarUrl(res.data.avatarUrl || null); 

          if (res.data.dob) {
            const [y, m, d] = res.data.dob.split('-');
            setDob(`${d}/${m}/${y}`);
          }
        }
      } catch (err) {
        console.log(err);
      } finally {
        setFetching(false);
      }
    };
    fetchProfile();
  }, []);

  const handlePhoneChange = (text) => {
    const cleaned = text.replace(/\D/g, '');
    setPhoneNumber(cleaned);
  };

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

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Quyền truy cập', 'Bạn cần cấp quyền truy cập thư viện ảnh để đổi Avatar!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, 
      aspect: [1, 1], 
      quality: 0.5,
    });
    
    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleUpdate = async () => {
    const nameTrimmed = fullName.trim();
    if (!nameTrimmed || nameTrimmed.length < 2) {
      Alert.alert('Lỗi', 'Họ và tên không hợp lệ.'); return;
    }
    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    if (!phoneRegex.test(phoneNumber)) {
      Alert.alert('Lỗi', 'Số điện thoại không hợp lệ.'); return;
    }
    const dobRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[012])\/(19|20)\d\d$/;
    if (!dobRegex.test(dob)) {
      Alert.alert('Lỗi', 'Ngày sinh không hợp lệ. Chuẩn DD/MM/YYYY.'); return;
    }
    if (!gender || !address.trim()) {
      Alert.alert('Lỗi', 'Vui lòng chọn giới tính và nhập địa chỉ.'); return;
    }

    setLoading(true);
    try {
      const [day, month, year] = dob.split('/');
      const formData = new FormData();
      formData.append('fullName', nameTrimmed);
      formData.append('phoneNumber', phoneNumber);
      formData.append('dob', `${year}-${month}-${day}`);
      formData.append('gender', gender);
      formData.append('address', address.trim());

      if (avatarUri) {
        const filename = avatarUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;
        formData.append('avatarUrl', { uri: avatarUri, name: filename, type });
      }

      const res = await axiosClient.put('/customers/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.code === 1000) {
        Alert.alert('Thành công', res.data, [{ text: 'Đóng', onPress: () => navigation.goBack() }]);
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể cập nhật hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  const currentImageSource = avatarUri ? { uri: avatarUri } : (serverAvatarUrl ? { uri: serverAvatarUrl } : null);

  if (fetching) {
    return <SkeletonProfile />;
  }

  return (
    <View style={styles.card}>
      {/* VÙNG AVATAR CHỈNH SỬA ĐƯỢC */}
      <View style={styles.idCardHeader}>
        <TouchableOpacity onPress={pickImage} activeOpacity={0.8} style={styles.avatarWrapper}>
          <View style={styles.avatarCircle}>
            {currentImageSource ? (
              <Image source={currentImageSource} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{fullName ? fullName.charAt(0).toUpperCase() : 'M'}</Text>
            )}
          </View>
          
          {/* Nút Edit (Camera Icon) */}
          <View style={styles.editAvatarBadge}>
            <Ionicons name="camera" size={14} color={theme.colors.surface} />
          </View>
        </TouchableOpacity>

        <Text style={styles.idNameText}>{fullName || 'Khách hàng MyPay'}</Text>
        <Text style={styles.idPhoneText}>{phoneNumber || 'Chưa có SĐT'}</Text>
      </View>

      <View style={styles.divider} />

      {/* INPUT FIELDS */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>HỌ VÀ TÊN</Text>
        <TextInput 
          style={styles.inputField} 
          value={fullName} 
          onChangeText={setFullName} 
          placeholder="Nhập họ và tên"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>SỐ ĐIỆN THOẠI</Text>
        <TextInput 
          style={styles.inputField} 
          value={phoneNumber} 
          onChangeText={handlePhoneChange} 
          keyboardType="numeric"
          maxLength={10}
          placeholder="VD: 0912345678"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>NGÀY SINH</Text>
        <TextInput 
          style={styles.inputField} 
          value={dob} 
          onChangeText={handleDobChange} 
          keyboardType="numeric"
          maxLength={10}
          placeholder="DD/MM/YYYY"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>GIỚI TÍNH</Text>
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
        <Text style={styles.inputLabel}>ĐỊA CHỈ</Text>
        <TextInput 
          style={styles.inputField} 
          value={address} 
          onChangeText={setAddress} 
          placeholder="Nhập địa chỉ hiện tại"
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      {/* PRIMARY CTA */}
      <TouchableOpacity 
        style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
        onPress={handleUpdate} 
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.surface} size="small" />
        ) : (
          <Text style={styles.submitBtnText}>LƯU THAY ĐỔI</Text>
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
    elevation: 3,
  },
  idCardHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: theme.colors.textPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: theme.colors.background,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarText: {
    fontSize: 32,
    color: theme.colors.surface,
    fontWeight: '700',
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: -4,
    backgroundColor: theme.colors.textPrimary, 
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.surface, 
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  idNameText: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  idPhoneText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.background,
    marginBottom: 24,
    marginHorizontal: -10,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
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
    fontSize: 16,
    color: theme.colors.textPrimary, 
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  genderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderOption: {
    flex: 1,
    backgroundColor: theme.colors.background, 
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  genderOptionSelected: {
    backgroundColor: theme.colors.textPrimary, 
    borderColor: theme.colors.textPrimary,
  },
  genderText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.textSecondary, 
    letterSpacing: 0.5,
  },
  genderTextSelected: {
    color: theme.colors.surface, 
  },
  submitBtn: {
    backgroundColor: theme.colors.primary, 
    borderRadius: 19, 
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: theme.colors.primaryText,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  }
});

export default PersonalProfileForm;
