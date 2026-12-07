import React from 'react';
import { View, Text, StyleSheet, StatusBar, Dimensions, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../configs/theme';
import VerifyCodeForm from '../components/VerifyCode/VerifyCodeForm';

const { width, height } = Dimensions.get('window');

const VerifyCodeScreen = ({ navigation, route }) => {
  const email = route?.params?.email || 'test-email@gmail.com';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* IMPRESSIVE BACKGROUND: Ambient Plasma Glow & Ghosted Text */}
      <View style={styles.ambientBackground}>
        <View style={styles.glowSphere1} />
        <View style={styles.glowSphere2} />

        <View style={styles.ghostTextLayer}>
          <Text style={styles.ghostText}>SECURE</Text>
          <Text style={styles.ghostText}>CODE</Text>
          <Text style={styles.ghostText}>VAULT</Text>
        </View>
      </View>

      {/* KEYBOARD AVOIDING VIEW */}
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
              <View style={styles.logoIcon}>
                <Ionicons name="shield-checkmark" size={30} color={theme.colors.surface} />
              </View>
              <Text style={styles.brandWordmark}>mypay</Text>
            </View>

            {/* VERIFY FORM COMPONENT */}
            <VerifyCodeForm navigation={navigation} email={email} />

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollGrow: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },

  // Background Effects
  ambientBackground: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: theme.colors.background,
  },
  glowSphere1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: theme.colors.black,
    opacity: 0.15,
  },
  glowSphere2: {
    position: 'absolute',
    bottom: height * 0.2,
    left: -150,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: theme.colors.black,
    opacity: 0.08,
  },
  ghostTextLayer: {
    position: 'absolute',
    top: height * 0.15,
    left: -20,
    transform: [{ rotate: '-5deg' }],
  },
  ghostText: {
    fontSize: 96,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    opacity: 0.04,
    letterSpacing: -2,
    lineHeight: 90,
  },

  container: {
    paddingHorizontal: 20,
  },

  // Brand Header
  brandHeader: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoIcon: {
    width: 64,
    height: 64,
    borderRadius: 19, // Signature 19px radius
    backgroundColor: theme.colors.textPrimary, // Ink Black fill
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: theme.colors.white,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  brandWordmark: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.textPrimary,
    letterSpacing: -1,
  },
});

export default VerifyCodeScreen;