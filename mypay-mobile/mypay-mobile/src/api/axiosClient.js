//axiosClient.js
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Thay bằng IP LAN máy tính của bạn (VD: 192.168.1.x) vì máy ảo/điện thoại không hiểu 'localhost'
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://192.168.1.11:8080/api/v1';

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// THÊM TOKEN VÀO MỌI REQUEST
axiosClient.interceptors.request.use(
  async (config) => {
    // Lấy token từ kho bảo mật
    const token = await SecureStore.getItemAsync('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// XỬ LÝ LỖI RESPONSES TỪ BACKEND
axiosClient.interceptors.response.use(
  (response) => {
    // Trả về data luôn cho gọn, ko cần .data.data ở các file khác
    if (response && response.data) {
      return response.data;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Nếu Backend báo lỗi 401 (Hết hạn token) và chưa thử refresh lại
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await SecureStore.getItemAsync('refreshToken');
        const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
        const newAccessToken = res.data.accessToken;

        // Lưu accessToken mới vào SecureStore
        await SecureStore.setItemAsync('accessToken', newAccessToken);

        // Khởi động lại luồng code bị kẹt
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosClient(originalRequest);

      } catch (refreshError) {
        // Nếu refresh cũng lỗi thì văng ra luôn
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;