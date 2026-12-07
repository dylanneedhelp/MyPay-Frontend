//useAuthStore.js
import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import axiosClient from '../api/axiosClient';

const getExpoToken = async () => {
  if (!Device.isDevice) return null;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) return null;

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
    return tokenData.data; // Trả về dạng ExponentPushToken[...]
  } catch (e) {
    return null;
  }
};

// Hàm đồng bộ Token của điện thoại xuống Backend MyPay
const syncPushTokenToBackend = async () => {
  const pushToken = await getExpoToken();
  if (pushToken) {
    try {
      await axiosClient.post('/notifications/device-token', { token: pushToken });
      console.log("Đã đồng bộ Push Token xuống Backend thành công!");
    } catch (error) {
      console.log("Lỗi đồng bộ Push Token:", error);
    }
  }
};
export const useAuthStore = create((set) => ({
  user: null,          
  accessToken: null,   
  isLoading: true,     

  // Hàm gọi khi đăng nhập
  login: async (token) => {
    // 1. Lưu token vào kho bảo mật để Axios Interceptor có thể lấy được
    await SecureStore.setItemAsync('accessToken', token);
    
    try {
      // 2. Dùng token đó gọi lên Backend lấy thông tin User
      const res = await axiosClient.get('/auth/token');
      // Dựa theo ApiResponse, code 200 (hoặc 1000 tùy cấu hình của bạn) là thành công
      if (res.code === 200 || res.code === 1000) {
        set({ user: res.data, accessToken: token, isLoading: false });
        syncPushTokenToBackend();
      } else {
        set({ accessToken: token, isLoading: false });
      }
    } catch (error) {
      console.log("Lỗi lấy thông tin user:", error);
      set({ accessToken: token, isLoading: false });
    }
  },

  // Hàm gọi khi đăng xuất
  logout: async () => {
    try {
      // Gọi API Logout trên Backend (Axios sẽ tự gắn Token vào Header)
      await axiosClient.post('/auth/logout');
    } catch (error) {
      console.log('Lỗi API Logout:', error);
    } finally {
      // Dù API có lỗi hay không thì vẫn phải xóa token dưới local
      await SecureStore.deleteItemAsync('accessToken');
      set({ user: null, accessToken: null, isLoading: false });
    }
  },

  // Hàm kiểm tra lúc mở app
  checkAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync('accessToken');
      if (token) {
        // Có token thì thử lấy thông tin user
        const res = await axiosClient.get('/auth/token');
        if (res.code === 200 || res.code === 1000) {
          set({ user: res.data, accessToken: token, isLoading: false });
          syncPushTokenToBackend();
        } else {
          // Token hỏng/hết hạn
          await SecureStore.deleteItemAsync('accessToken');
          set({ isLoading: false });
        }
      } else {
        set({ isLoading: false });
      }
    } catch (e) {
      await SecureStore.deleteItemAsync('accessToken');
      set({ isLoading: false });
    }
  },
}));