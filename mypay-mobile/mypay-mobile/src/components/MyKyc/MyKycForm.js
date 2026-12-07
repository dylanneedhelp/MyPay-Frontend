import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../../api/axiosClient';
import { theme } from '../../configs/theme';

export const SkeletonKyc = () => {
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
    <Animated.View style={[styles.card, { opacity: fadeAnim, alignItems: 'center', paddingVertical: 40 }]}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: theme.colors.border, marginBottom: 20 }} />
      <View style={{ width: '60%', height: 20, backgroundColor: theme.colors.border, borderRadius: 4, marginBottom: 32 }} />

      <View style={styles.infoRow}>
        <View style={{ width: 80, height: 14, backgroundColor: theme.colors.border, borderRadius: 4 }} />
        <View style={{ width: 120, height: 14, backgroundColor: theme.colors.border, borderRadius: 4 }} />
      </View>
      <View style={styles.infoRow}>
        <View style={{ width: 80, height: 14, backgroundColor: theme.colors.border, borderRadius: 4 }} />
        <View style={{ width: 100, height: 14, backgroundColor: theme.colors.border, borderRadius: 4 }} />
      </View>
    </Animated.View>
  );
};

const MyKycForm = ({ navigation, kycData }) => {
  const getStatusDisplay = (status) => {
    switch (status) {
      case 'APPROVED':
        return { color: '#2e7d32', bg: '#e6f4ea', title: 'ĐÃ PHÊ DUYỆT', icon: 'shield-checkmark', desc: 'Tài khoản của bạn đã được xác thực hoàn toàn.' };
      case 'REJECTED':
        return { color: '#e83b47', bg: '#fdf2f2', title: 'HỒ SƠ BỊ TỪ CHỐI', icon: 'close-circle', desc: 'Có lỗi trong quá trình thẩm định giấy tờ của bạn.' };
      default:
        return { color: '#ec660d', bg: '#fef0e8', title: 'ĐANG CHỜ DUYỆT', icon: 'time', desc: 'Hệ thống đang tiến hành đối chiếu thông tin.' };
    }
  };

  const statusObj = getStatusDisplay(kycData?.status);

  return (
    <View style={styles.card}>
      {/* STATUS HEADER */}
      <View style={styles.statusHeader}>
        <View style={[styles.iconCircle, { backgroundColor: statusObj.bg }]}>
          <Ionicons name={statusObj.icon} size={40} color={statusObj.color} />
        </View>
        <Text style={[styles.statusTitle, { color: statusObj.color }]}>{statusObj.title}</Text>
        <Text style={styles.statusDesc}>{statusObj.desc}</Text>
      </View>

      <View style={styles.divider} />

      {/* INFO ROWS */}
      <View style={styles.infoRow}>
        <Text style={styles.label}>Số CCCD/CMND:</Text>
        <Text style={styles.value}>{kycData?.idCardNumber || '---'}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Ngày cập nhật:</Text>
        <Text style={styles.value}>
          {kycData?.verifiedAt ? new Date(kycData.verifiedAt).toLocaleDateString('vi-VN') : 'Đang xử lý'}
        </Text>
      </View>
      <View style={styles.infoRow}>
        <Text style={styles.label}>Người duyệt</Text>
        <Text style={styles.value}>
          {kycData?.reviewerName || 'Đang xử lý'}
        </Text>
      </View>

      {/* REASON IF REJECTED */}
      {kycData?.status === 'REJECTED' && kycData?.rejectionReason && (
        <View style={styles.reasonBox}>
          <View style={styles.reasonHeader}>
            <Ionicons name="alert-circle" size={16} color="#e83b47" />
            <Text style={styles.reasonTitle}>Lý do từ chối:</Text>
          </View>
          <Text style={styles.reasonText}>{kycData.rejectionReason}</Text>
        </View>
      )}

      {/* RE-SUBMIT BUTTON */}
      {(!kycData || kycData?.status === 'REJECTED') && (
        <TouchableOpacity
          style={styles.submitBtn}
          onPress={() => navigation.replace('CreateKyc')}
          activeOpacity={0.85}
        >
          <Text style={styles.submitBtnText}>GỬI LẠI HỒ SƠ MỚI</Text>
        </TouchableOpacity>
      )}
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
  statusHeader: { alignItems: 'center', marginBottom: 12 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  statusTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.5, marginBottom: 8 },
  statusDesc: { fontSize: 14, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 20, paddingHorizontal: 10 },
  divider: { height: 1, backgroundColor: theme.colors.background, marginVertical: 24 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  label: { fontSize: 14, color: theme.colors.textSecondary, fontWeight: '500' },
  value: { fontSize: 16, color: theme.colors.textPrimary, fontWeight: '700', letterSpacing: 0.5 },
  reasonBox: { backgroundColor: '#fdf2f2', padding: 16, borderRadius: 16, marginTop: 12, marginBottom: 24, borderWidth: 1, borderColor: '#f8d7da' },
  reasonHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  reasonTitle: { color: '#e83b47', fontWeight: '700', fontSize: 13, marginLeft: 6, letterSpacing: 0.5 },
  reasonText: { color: theme.colors.textPrimary, fontSize: 14, lineHeight: 22 },
  submitBtn: { backgroundColor: theme.colors.primary, borderRadius: 19, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  submitBtnText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
});

export default MyKycForm;
