import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const ProfileHeader = ({ profile }) => {
  return (
    <View style={styles.profileCard}>
      <View style={styles.avatarCircle}>
        {profile?.avatarUrl ? (
          <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImage} />
        ) : (
          <Text style={styles.avatarText}>
            {profile?.fullName ? profile.fullName.charAt(0).toUpperCase() : 'M'}
          </Text>
        )}
      </View>
      <Text style={styles.userName}>{profile?.fullName || 'Người dùng MyPay'}</Text>
      <Text style={styles.userPhone}>{profile?.phoneNumber || 'Chưa cập nhật SĐT'}</Text>
      
      <View style={[ profile?.statusKycPrf === 'APPROVED' ? styles.kycBadgeApprove : styles.kycBadgePending]}>
        <Ionicons 
          name={profile?.statusKycPrf === 'APPROVED' ? "checkmark-circle" : "alert-circle"} 
          size={14} 
          color={profile?.statusKycPrf === 'APPROVED' ? "#2e7d32" : "#ec660d"} 
        />
        <Text style={[styles.kycText, profile?.statusKycPrf === 'APPROVED' ? styles.kycApproved : styles.kycPending]}>
          {profile?.statusKycPrf === 'APPROVED' ? ' Đã định danh' : ' Chưa định danh (eKYC)'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  profileCard: { 
    alignItems: 'center', 
    backgroundColor: theme.colors.surface, 
    borderRadius: 40,
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 12 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 24, 
    elevation: 4,
    marginBottom: 24,
  },
  avatarCircle: { 
    width: 72, 
    height: 72, 
    borderRadius: 36, 
    backgroundColor: theme.colors.textPrimary, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 16,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarText: { 
    fontSize: 28, 
    color: theme.colors.surface, 
    fontWeight: '700' 
  },
  userName: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: theme.colors.textPrimary, 
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  userPhone: { 
    fontSize: 14, 
    color: theme.colors.textSecondary, 
    marginBottom: 16 
  },
  kycBadgeApprove: { 
    flexDirection: 'row', 
    backgroundColor: '#e6f4ea', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 100, 
    alignItems: 'center' 
  },
  kycBadgePending: { 
    flexDirection: 'row', 
    backgroundColor: '#fef0e8', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 100, 
    alignItems: 'center' 
  },
  kycText: { 
    fontSize: 12, 
    fontWeight: '600',
    marginLeft: 4,
  },
  kycApproved: {
    color: '#2e7d32', 
  },
  kycPending: {
    color: '#ec660d', 
  }
});

export default ProfileHeader;
