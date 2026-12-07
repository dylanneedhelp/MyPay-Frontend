import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Image } from 'react-native';

// Import logo từ thư mục assets (cùng cấp với src)
import LogoMyPay from '../../assets/LOGOMYPAY.jpg';
import { theme } from '../configs/theme';

const SplashScreen = () => {
  // Các giá trị Animation
  const fadeLogoAnim = useRef(new Animated.Value(0)).current;
  const scaleLogoAnim = useRef(new Animated.Value(0.8)).current;
  const glowPulseAnim = useRef(new Animated.Value(1)).current;
  const fadeTextAnim = useRef(new Animated.Value(0)).current;
  const slideTextAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    // Bước 1: Logo mượt mà hiện ra và nảy nhẹ (Spring effect)
    Animated.parallel([
      Animated.timing(fadeLogoAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleLogoAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Bước 2: Bắt đầu cho chữ trượt lên
      Animated.parallel([
        Animated.timing(fadeTextAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideTextAnim, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();

      // Bước 3: Hiệu ứng quầng sáng "thở" (Glow Pulse) đằng sau logo
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowPulseAnim, {
            toValue: 1.4, // Tỏa rộng ra
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glowPulseAnim, {
            toValue: 1, // Thu lại
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, []);

  return (
    <View style={styles.container}>
      {/* Khu vực Logo */}
      <View style={styles.logoContainer}>
        {/* Lớp Glow phát sáng phía sau */}
        <Animated.View
          style={[
            styles.glowAura,
            {
              opacity: glowPulseAnim.interpolate({
                inputRange: [1, 1.4],
                outputRange: [0.5, 0], // Càng tỏa rộng càng mờ đi
              }),
              transform: [{ scale: glowPulseAnim }],
            },
          ]}
        />

        {/* Logo chính */}
        <Animated.View
          style={[
            styles.logoWrapper,
            {
              opacity: fadeLogoAnim,
              transform: [{ scale: scaleLogoAnim }],
            },
          ]}
        >
          <Image
            source={LogoMyPay}
            style={styles.logoImage}
            resizeMode="cover"
          />
        </Animated.View>
      </View>

      {/* Wordmark & Caption */}
      <Animated.View
        style={{
          opacity: fadeTextAnim,
          transform: [{ translateY: slideTextAnim }],
          alignItems: 'center',
        }}
      >
        <Text style={styles.logoText}>mypay</Text>
        <Text style={styles.captionText}>FINANCIAL ASSETS. IN ONE PLACE.</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background, // Porcelain canvas
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  glowAura: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: theme.colors.black, // Voltage Magenta pulse
  },
  logoWrapper: {
    width: 88,
    height: 88,
    borderRadius: 24, // Bo góc lớn mềm mại thay vì hình vuông cứng
    backgroundColor: theme.colors.surface,
    shadowColor: theme.colors.black,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  logoText: {
    fontSize: 36,
    fontWeight: '700',
    color: theme.colors.textPrimary, // Ink Black
    letterSpacing: -1,
  },
  captionText: {
    marginTop: 8,
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textSecondary, // Stone
    letterSpacing: 1.5, // tracked-out caps chuẩn style Glow
  },
});

export default SplashScreen;