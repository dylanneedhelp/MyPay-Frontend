import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import { useAuthStore } from '../../store/useAuthStore';
import { theme } from '../../configs/theme';

const ChangePasswordForm = ({ navigation }) => {
  const { user } = useAuthStore();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChangePass = async () => {
    if (!oldPassword || !newPassword) {
      Alert.alert('Lỗi', 'Vui lòng nhập đủ mật khẩu cũ và mới');
      return;
    }
    setLoading(true);
    try {
      const res = await axiosClient.post('/auth/change-password', {
        username: user?.sub || user?.username,
        oldPassword,
        newPassword
      });
      if (res.code === 1000 || res.data) {
        Alert.alert('Thành công', 'Đổi mật khẩu thành công!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Đổi mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.headline}>Security.</Text>
      <Text style={styles.subHeadline}>Update your vault credentials.</Text>

      {/* OLD PASSWORD INPUT */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>MẬT KHẨU CŨ</Text>
        <View style={styles.inputWrapper}>
          <TextInput 
            style={styles.inputText} 
            placeholder="Nhập mật khẩu hiện tại" 
            value={oldPassword} 
            onChangeText={setOldPassword} 
            secureTextEntry={!showOldPassword}
            placeholderTextColor={theme.colors.placeholder}
          />
          <TouchableOpacity 
            style={styles.eyeBtn} 
            onPress={() => setShowOldPassword(!showOldPassword)}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={showOldPassword ? "eye-outline" : "eye-off-outline"} 
              size={20} 
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* NEW PASSWORD INPUT */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>MẬT KHẨU MỚI</Text>
        <View style={styles.inputWrapper}>
          <TextInput 
            style={styles.inputText} 
            placeholder="Nhập mật khẩu mới" 
            value={newPassword} 
            onChangeText={setNewPassword} 
            secureTextEntry={!showNewPassword}
            placeholderTextColor={theme.colors.placeholder}
          />
          <TouchableOpacity 
            style={styles.eyeBtn} 
            onPress={() => setShowNewPassword(!showNewPassword)}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={showNewPassword ? "eye-outline" : "eye-off-outline"} 
              size={20} 
              color={theme.colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* PRIMARY CTA */}
      <TouchableOpacity 
        style={[styles.primaryBtn, loading && styles.disabledBtn]} 
        onPress={handleChangePass} 
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.primaryText} size="small" />
        ) : (
          <Text style={styles.primaryBtnText}>XÁC NHẬN ĐỔI</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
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
  },
  headline: {
    fontSize: 32,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -0.72,
    marginBottom: 8,
  },
  subHeadline: {
    fontSize: 15,
    fontWeight: '400',
    color: theme.colors.textSecondary,
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 8,
  },
  inputText: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: theme.colors.textPrimary,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  eyeBtn: {
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 19,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  primaryBtnText: {
    color: theme.colors.primaryText,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  }
});

export default ChangePasswordForm;
