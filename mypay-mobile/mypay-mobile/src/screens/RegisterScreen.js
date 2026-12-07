import React from 'react';
import { View, Text, StyleSheet, StatusBar, Dimensions, KeyboardAvoidingView, ScrollView, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LogoMyPay from '../../assets/LOGOMYPAY.jpg';
import { theme } from '../configs/theme';
import RegisterForm from '../components/Register/RegisterForm';
import AnimatedBackground from '../components/AnimatedBackground';

const { width, height } = Dimensions.get('window');

const RegisterScreen = ({ navigation }) => {
  return (
    <AnimatedBackground>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        <KeyboardAvoidingView
          style={styles.keyboardAvoid}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollGrow}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.container}>
              {/* BRAND LOGO MARK */}
              <View style={styles.brandHeader}>
                <View style={styles.logoWrapper}>
                  <Image source={LogoMyPay} style={styles.logoImage} />
                </View>
                <Text style={styles.brandWordmark}>mypay</Text>
                <Text style={styles.brandTagline}>Khởi tạo tài khoản & kết nối ví tín dụng số</Text>
              </View>

              {/* REGISTER FORM COMPONENT */}
              <RegisterForm navigation={navigation} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AnimatedBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollGrow: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  container: {
    paddingHorizontal: 20,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoWrapper: {
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    overflow: 'hidden',
  },
  logoImage: {
    width: 60,
    height: 60,
    borderRadius: 15,
    resizeMode: 'cover',
  },
  brandWordmark: {
    fontSize: 28,
    fontWeight: '800',
    color: '#14151c',
    letterSpacing: -1,
  },
  brandTagline: {
    fontSize: 13,
    color: '#666666',
    marginTop: 4,
    fontWeight: '500',
  },
});

export default RegisterScreen;