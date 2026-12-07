// src/components/toastConfig.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { navigate } from '../navigation/RootNavigation';
import LogoMyPay from '../../assets/LOGOMYPAY.jpg'; // Import Logo App

export const toastConfig = {
  // Loại 1: Thông báo Thành công / Tiền về (Dấu chấm Magenta)
  glowSuccess: ({ text1, text2 }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={() => navigate('Notification')}>
      <View style={styles.logoWrapper}>
        <View style={styles.iconBox}>
          <Image source={LogoMyPay} style={styles.logoImage} />
        </View>
        <View style={[styles.statusDot, { backgroundColor: '#cc62d5' }]} />
      </View>
      <View style={styles.textGroup}>
        <Text style={styles.title}>{text1}</Text>
        <Text style={styles.message} numberOfLines={3}>{text2}</Text>
      </View>
    </TouchableOpacity>
  ),

  // Loại 2: Thông báo Cảnh báo / Lỗi (Dấu chấm Đỏ)
  glowError: ({ text1, text2 }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={() => navigate('Notification')}>
      <View style={styles.logoWrapper}>
        <View style={styles.iconBox}>
          <Image source={LogoMyPay} style={styles.logoImage} />
        </View>
        <View style={[styles.statusDot, { backgroundColor: '#e83b47' }]} />
      </View>
      <View style={styles.textGroup}>
        <Text style={styles.title}>{text1}</Text>
        <Text style={styles.message} numberOfLines={3}>{text2}</Text>
      </View>
    </TouchableOpacity>
  ),

  // Loại 3: Thông báo Hệ thống (Dấu chấm Cam)
  glowInfo: ({ text1, text2 }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={() => navigate('Notification')}>
      <View style={styles.logoWrapper}>
        <View style={styles.iconBox}>
          <Image source={LogoMyPay} style={styles.logoImage} />
        </View>
        <View style={[styles.statusDot, { backgroundColor: '#ec660d' }]} />
      </View>
      <View style={styles.textGroup}>
        <Text style={styles.title}>{text1}</Text>
        <Text style={styles.message} numberOfLines={3}>{text2}</Text>
      </View>
    </TouchableOpacity>
  )
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff', // Pure White
    width: '90%',
    padding: 16,
    borderRadius: 24, // Chuẩn Glow Radius
    borderWidth: 1,
    borderColor: '#eaeaea',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 5,
    marginTop: 10, 
  },
  logoWrapper: {
    position: 'relative',
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#eaeaea',
    overflow: 'hidden', // Quan trọng để bo góc logo
  },
  logoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  statusDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ffffff', // Viền trắng tạo độ cắt (cut-out) với logo
    zIndex: 10,
  },
  textGroup: {
    flex: 1,
    marginLeft: 14,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#131517',
    marginBottom: 4, 
    letterSpacing: -0.2,
  },
  message: {
    fontSize: 13,
    color: '#737577',
    lineHeight: 18,
  }
});