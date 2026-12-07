import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import axiosClient from '../api/axiosClient';
import { useAuthStore } from '../store/useAuthStore';
import { theme } from '../configs/theme';

const AuthLoadingScreen = ({ navigation }) => {
  const { user } = useAuthStore();

  useEffect(() => {
    const routeUser = async () => {
      try {
        let currentUser = user;

        // Nếu user trong store chưa có (ví dụ reload hoặc mới login), gọi lấy thông tin user
        if (!currentUser) {
          const tokenRes = await axiosClient.get('/auth/token');
          if ((tokenRes.code === 200 || tokenRes.code === 1000) && tokenRes.data) {
            currentUser = tokenRes.data;
            useAuthStore.setState({ user: currentUser });
          }
        }

        const roles = currentUser?.roles
          ? Array.isArray(currentUser.roles)
            ? currentUser.roles
            : [currentUser.roles]
          : [];

        // 1. Quản trị viên (ADMIN) -> Màn hình thông báo dùng Web Backoffice
        if (roles.includes('ADMIN')) {
          navigation.replace('AdminNotice');
          return;
        }

        // 2. Nhân viên (APPRAISER, APPROVER, ACCOUNTANT, STAFF, ...) -> Màn hình Quét QR Chấm công
        const isEmployee =
          roles.some((r) => ['APPRAISER', 'APPROVER', 'ACCOUNTANT', 'STAFF', 'EMPLOYEE'].includes(r)) ||
          (!roles.includes('USER') && roles.length > 0);

        if (isEmployee) {
          navigation.replace('EmployeeAttendance');
          return;
        }

        // 3. Khách hàng thông thường (USER) -> Kiểm tra Profile để vào Ví
        const res = await axiosClient.get('/customers/customer-profile');
        if (res.code === 1000 && res.data != null) {
          navigation.replace('MainTabs');
        } else {
          navigation.replace('CreateProfile');
        }
      } catch (error) {
        console.log('Lỗi xác thực luồng đăng nhập:', error);
        // Fallback: nếu lỗi kiểm tra profile, chuyển sang CreateProfile
        navigation.replace('CreateProfile');
      }
    };

    routeUser();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.colors.buttonBlue} />
      <Text style={styles.text}>Đang kiểm tra tài khoản...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.surface },
  text: { marginTop: 15, color: theme.colors.textSecondary, fontSize: 14, fontWeight: '500' }
});

export default AuthLoadingScreen;