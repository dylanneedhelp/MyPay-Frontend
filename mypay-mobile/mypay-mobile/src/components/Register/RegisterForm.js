import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import { theme } from '../../configs/theme';

const RegisterForm = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onRegisterPressed = async () => {
    if (!username || !email || !password) {
      Alert.alert('Lỗi', 'Vui lòng điền đủ thông tin');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosClient.post('/auth/register', { username, email, password });
      
      if (response.code === 1000 || response.code === 200) {
        Alert.alert('Thành công', 'Vui lòng kiểm tra email để lấy mã OTP');
        navigation.navigate('VerifyCode', { email: email });
      } else {
        Alert.alert('Đăng ký thất bại', response.message);
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Lỗi hệ thống', error.response?.data?.message || 'Không thể đăng ký');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.registerCard}>
      <Text style={styles.headline}>Create account.</Text>
      <Text style={styles.subHeadline}>Join the financial network.</Text>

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
        <Text style={styles.inputLabel}>EMAIL</Text>
        <View style={styles.inputWrapper}>
          <TextInput 
            style={styles.inputText} 
            placeholder="Enter your email" 
            value={email} 
            onChangeText={setEmail} 
            keyboardType="email-address"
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
            placeholder="Create a strong password" 
            value={password} 
            onChangeText={setPassword} 
            secureTextEntry={!showPassword} 
            placeholderTextColor={theme.colors.placeholder}
          />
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
        onPress={onRegisterPressed}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.primaryText} size="small" />
        ) : (
          <Text style={styles.primaryBtnText}>SIGN UP</Text>
        )}
      </TouchableOpacity>

      {/* SECONDARY GHOST CTA */}
      <TouchableOpacity 
        style={styles.ghostBtn} 
        onPress={() => navigation.navigate('Login')}
        activeOpacity={0.85}
      >
        <Text style={styles.ghostBtnText}>ALREADY HAVE AN ACCOUNT?</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  registerCard: {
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
  }
});

export default RegisterForm;
