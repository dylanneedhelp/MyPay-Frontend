import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const LoanBanner = ({ navigation }) => {
  return (
    <View style={styles.bannerWrapper}>
      <TouchableOpacity style={styles.banner} onPress={() => navigation.navigate('ApplyLoan')} activeOpacity={0.9}>
        <View style={styles.bannerContent}>
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>VAY TIÊU DÙNG</Text>
          </View>
          <Text style={styles.bannerTitle}>Cấp vốn linh hoạt</Text>
          <Text style={styles.bannerSub}>Hạn mức chủ động. Lãi suất tối ưu tự động dựa trên khoản vay của bạn.</Text>
        </View>
        <View style={styles.bannerIconCircle}>
          <Ionicons name="flash" size={20} color={theme.colors.surface} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerWrapper: {
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  banner: {
    backgroundColor: theme.colors.surface, 
    borderRadius: 32, 
    padding: 24,
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 8 }, 
    shadowOpacity: 0.04, 
    shadowRadius: 16, 
    elevation: 3,
  },
  bannerContent: { 
    flex: 1,
    paddingRight: 12,
  },
  newBadge: {
    backgroundColor: '#defae3',
    borderRadius: 4, 
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#27ae60', 
    letterSpacing: 0.8,
  },
  bannerTitle: { 
    color: theme.colors.textPrimary, 
    fontSize: 18, 
    fontWeight: '700', 
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  bannerSub: { 
    color: theme.colors.textSecondary, 
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  bannerIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: theme.colors.primary, 
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LoanBanner;
