// src/components/AnimatedBackground.js
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const AnimatedBackground = ({ children }) => {
  // Khởi tạo các giá trị animation
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;
  const anim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Chuyển động lặp lại liên tục, chậm rãi và mượt mà (dùng Native Driver để tối ưu 100% hiệu năng)
    const startFloating = (anim, duration) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: duration,
            useNativeDriver: true, // Không gây lag luồng JS
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: duration,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    startFloating(anim1, 15000); // Khối 1 trượt trong 15s
    startFloating(anim2, 18000); // Khối 2 trượt trong 18s
    startFloating(anim3, 20000); // Khối 3 trượt trong 20s
  }, [anim1, anim2, anim3]);

  // Nội suy giá trị để tạo quỹ đạo bay (Dịch chuyển ngang, dọc và phóng to thu nhỏ)
  const blob1Transform = [
    { translateX: anim1.interpolate({ inputRange: [0, 1], outputRange: [0, 80] }) },
    { translateY: anim1.interpolate({ inputRange: [0, 1], outputRange: [0, 120] }) },
    { scale: anim1.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.2, 1] }) }
  ];

  const blob2Transform = [
    { translateX: anim2.interpolate({ inputRange: [0, 1], outputRange: [0, -100] }) },
    { translateY: anim2.interpolate({ inputRange: [0, 1], outputRange: [0, -80] }) },
    { scale: anim2.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.3, 1] }) }
  ];

  const blob3Transform = [
    { translateX: anim3.interpolate({ inputRange: [0, 1], outputRange: [-50, 50] }) },
    { translateY: anim3.interpolate({ inputRange: [0, 1], outputRange: [100, -50] }) },
    { scale: anim3.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1.1, 0.9, 1.1] }) }
  ];

  return (
    <View style={styles.container}>
      {/* Màu nền gốc: Sứ Porcelain */}
      <View style={styles.baseBackground} />
      
      {/* Các khối sáng lơ lửng tạo hiệu ứng Gradient mượt mà */}
      <Animated.View style={[styles.blob, styles.blob1, { transform: blob1Transform }]} />
      <Animated.View style={[styles.blob, styles.blob2, { transform: blob2Transform }]} />
      <Animated.View style={[styles.blob, styles.blob3, { transform: blob3Transform }]} />

      {/* Nội dung của App đè lên trên */}
      <View style={styles.contentLayer}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa', // Canvas white paper
  },
  baseBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fafafa',
  },
  blob: {
    position: 'absolute',
    borderRadius: 9999, // Hình tròn hoàn hảo
  },
  blob1: {
    width: width * 1.1,
    height: width * 1.1,
    backgroundColor: '#7af3ff', // Cyan Spark
    opacity: 0.14,
    top: -width * 0.35,
    left: -width * 0.25,
  },
  blob2: {
    width: width * 1.0,
    height: width * 1.0,
    backgroundColor: '#d3fb52', // Voltage Lime
    opacity: 0.12,
    bottom: -width * 0.25,
    right: -width * 0.2,
  },
  blob3: {
    width: width * 0.9,
    height: width * 0.9,
    backgroundColor: '#ffffff',
    opacity: 0.85,
    top: height * 0.25,
    left: width * 0.05,
  },
  contentLayer: {
    flex: 1,
    ...StyleSheet.absoluteFillObject,
  }
});

export default AnimatedBackground;