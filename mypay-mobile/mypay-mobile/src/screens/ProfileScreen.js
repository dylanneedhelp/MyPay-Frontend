import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, ActivityIndicator, StatusBar } from 'react-native';
import { useAuthStore } from '../store/useAuthStore';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import ProfileHeader from '../components/Profile/ProfileHeader';
import { MenuOption, MenuSection } from '../components/Profile/ProfileMenu';

const ProfileScreen = ({ navigation }) => {
  const { logout } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axiosClient.get('/customers/my-all-profile');
        if (res.code === 1000) {
          setProfile(res.data);
        }
      } catch (error) {
        console.log('Lỗi lấy profile:', error);
      } finally {
        setLoading(false);
      }
    };
    
    const unsubscribe = navigation.addListener('focus', () => {
      fetchProfile();
    });
    return unsubscribe;
  }, [navigation]);

  const handleKycNavigation = async () => {
    try {
      const res = await axiosClient.get('/customers/kyc');
      if (res.code === 1000 && res.data) {
        navigation.navigate('MyKyc');
      } else {
        navigation.navigate('CreateKyc');
      }
    } catch (error) {
      navigation.navigate('CreateKyc');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color={theme.colors.voltageMagenta} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      {/* Top Header Row */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Cá nhân</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <ProfileHeader profile={profile} />

        {/* Section 1: Tài khoản */}
        <MenuSection title="Tài khoản">
          <MenuOption 
            icon="person-outline" 
            title="Hồ sơ cá nhân" 
            subtitle="Chỉnh sửa thông tin cá nhân" 
            onPress={() => navigation.navigate('PersonalProfile')} 
          />
          <MenuOption 
            icon="shield-checkmark-outline" 
            title="Định danh điện tử (eKYC)" 
            subtitle={profile?.statusKycPrf || 'Chưa cập nhật'} 
            onPress={handleKycNavigation} 
          />
          <MenuOption 
            icon="card-outline" 
            title="Ngân hàng liên kết" 
            subtitle={`${profile?.linkedBankAccounts?.length || 0} thẻ liên kết`} 
            onPress={() => navigation.navigate('LinkedBank')} 
          />
        </MenuSection>

        {/* Section 2: Bảo mật & Cài đặt */}
        <MenuSection title="Bảo mật & Cài đặt">
          <MenuOption 
            icon="lock-closed-outline" 
            title="Đổi mật khẩu" 
            subtitle="Thay đổi mật khẩu đăng nhập" 
            onPress={() => navigation.navigate('ChangePassword')} 
          />
          <MenuOption 
            icon="finger-print-outline" 
            title="Sinh trắc học" 
            subtitle="Vân tay / FaceID" 
            onPress={() => navigation.navigate('Maintenance')} 
          />
        </MenuSection>

        {/* Section 3: Hỗ trợ & Khiếu nại */}
        <MenuSection title="Hỗ trợ & Khiếu nại">
          <MenuOption 
            icon="help-buoy-outline" 
            title="Trung tâm trợ giúp (Helpdesk)" 
            subtitle="Gửi khiếu nại, tra cứu sự cố & CSKH" 
            onPress={() => navigation.navigate('Support')} 
          />
        </MenuSection>

        {/* Section 4: Đăng xuất */}
        <MenuSection>
          <MenuOption 
            icon="log-out-outline" 
            title="Đăng xuất" 
            onPress={logout} 
            isDanger={true} 
          />
        </MenuSection>
        
        <Text style={styles.versionText}>Phiên bản 1.0.0 • Glow Design System</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: theme.colors.background
  },
  loadingContainer: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: theme.colors.background
  },
  headerRow: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: theme.colors.textPrimary, 
    letterSpacing: -0.5 
  },
  scrollContent: { 
    paddingHorizontal: 20, 
    paddingBottom: 48,
    paddingTop: 8,
  },
  versionText: { 
    textAlign: 'center', 
    color: theme.colors.placeholder, 
    fontSize: 12, 
    marginTop: 10,
    marginBottom: 20,
  }
});

export default ProfileScreen;