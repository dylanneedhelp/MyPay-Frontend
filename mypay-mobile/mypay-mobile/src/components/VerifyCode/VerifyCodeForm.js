import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, TextInput, ActivityIndicator, Pressable } from 'react-native';
import axiosClient from '../../api/axiosClient';
import { theme } from '../../configs/theme';

const OTP_LENGTH = 6;

const VerifyCodeForm = ({ navigation, email }) => {
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  const onVerifyPressed = async () => {
    if (otpCode.length < OTP_LENGTH) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ mã OTP 6 số');
      return;
    }

    setLoading(true);
    try {
      const response = await axiosClient.post('/auth/verify-otp', { email, otpCode });

      if (response.code === 1000 || response.code === 200) {
        Alert.alert('Thành công', 'Tài khoản đã được kích hoạt, bạn có thể đăng nhập.');
        navigation.navigate('Login');
      } else {
        Alert.alert('Xác thực thất bại', response.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Mã OTP không hợp lệ');
    } finally {
      setLoading(false);
    }
  };

  const onResendOtp = async () => {
    try {
      await axiosClient.post('/auth/resend-otp', { email });
      Alert.alert('Thông báo', 'Mã OTP mới đã được gửi lại vào email của bạn.');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể gửi lại OTP lúc này');
    }
  };

  const renderOtpBoxes = () => {
    return (
      <Pressable style={styles.otpContainer} onPress={() => inputRef.current?.focus()}>
        {Array(OTP_LENGTH).fill().map((_, index) => {
          const digit = otpCode[index] || '';
          const isCurrentDigit = index === otpCode.length;
          const isLastDigit = index === OTP_LENGTH - 1;
          const isCodeFull = otpCode.length === OTP_LENGTH;
          const isFocused = isCurrentDigit || (isLastDigit && isCodeFull);

          return (
            <View key={index} style={[styles.otpBox, isFocused && styles.otpBoxActive]}>
              <Text style={styles.otpText}>{digit}</Text>
            </View>
          );
        })}
      </Pressable>
    );
  };

  return (
    <View style={styles.verifyCard}>
      <Text style={styles.headline}>Verify code.</Text>
      <Text style={styles.subHeadline}>Mã xác thực 6 số đã được gửi tới: {email}</Text>

      {/* SPLIT INPUT OTP FIELDS */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>MÃ OTP</Text>

        <View>
          {renderOtpBoxes()}
          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            value={otpCode}
            onChangeText={setOtpCode}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoFocus={true}
            caretHidden={true}
          />
        </View>
      </View>

      {/* PRIMARY CTA */}
      <TouchableOpacity
        style={[styles.primaryBtn, loading && styles.disabledBtn]}
        onPress={onVerifyPressed}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={theme.colors.surface} size="small" />
        ) : (
          <Text style={styles.primaryBtnText}>XÁC NHẬN KÍCH HOẠT</Text>
        )}
      </TouchableOpacity>

      {/* SECONDARY GHOST CTA */}
      <TouchableOpacity
        style={styles.ghostBtn}
        onPress={onResendOtp}
        activeOpacity={0.85}
      >
        <Text style={styles.ghostBtnText}>GỬI LẠI MÃ OTP</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  verifyCard: {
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
    fontSize: 14,
    fontWeight: '400',
    color: theme.colors.textSecondary,
    marginBottom: 32,
    lineHeight: 20,
  },
  inputGroup: {
    marginBottom: 32,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  otpBox: {
    width: 44,
    height: 54,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBoxActive: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.green,
    shadowColor: theme.colors.green,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  otpText: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.textPrimary,
  },
  hiddenInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  primaryBtn: {
    backgroundColor: theme.colors.black,
    borderRadius: 19,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.7,
  },
  primaryBtnText: {
    color: theme.colors.surface,
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  ghostBtn: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.textPrimary,
    borderRadius: 19,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  ghostBtnText: {
    color: theme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  }
});

export default VerifyCodeForm;
