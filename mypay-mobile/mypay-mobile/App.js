// App.js
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
// Import cấu hình
import AppNavigator from './src/navigation/AppNavigator';
import { toastConfig } from './src/components/toastConfig'; // Đường dẫn trỏ tới file bạn vừa tạo ở Bước 1

// 1. Cấu hình OS: Khi đang mở App, Không hiện banner mặc định của iOS/Android mà để Toast tự lo
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false, // Tắt alert native để xài Toast
    shouldPlaySound: true,  // Vẫn phát âm thanh "tinh tinh"
    shouldSetBadge: false,
  }),
});

export default function App() {

  useEffect(() => {
    // 2. Hàm đăng ký xin quyền và lấy Token
    const registerForPushNotificationsAsync = async () => {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#cc62d5',
        });
      }

      if (Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        if (finalStatus !== 'granted') {
          console.log('Khách hàng từ chối cấp quyền thông báo!');
          return;
        }
        
        try {
          console.log("Đang lấy Token từ server Expo...");
          const projectId = Constants.expoConfig?.extra?.eas?.projectId;
          if (!projectId) {
            console.log("Chưa có projectId. Hãy chạy 'eas init' trên terminal!");
            return;
          }
          // THÊM PROJECT ID VÀO ĐÂY LÀ ĐƯỢC
          const tokenData = await Notifications.getExpoPushTokenAsync({
            projectId: projectId, 
          });
          console.log("=== EXPO PUSH TOKEN ===\n", tokenData.data);
        } catch (error) {
          console.error("LỖI LẤY TOKEN EXPO:", error.message);
        }

      } else {
        console.log('Push Notifications chỉ hoạt động trên máy thật (Không chạy trên Simulator)');
      }
    };

    registerForPushNotificationsAsync();

    // 3. Lắng nghe thông báo bắn tới khi ĐANG MỞ APP (Foreground)
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      // Rút trích Data từ Backend gửi lên
      const title = notification.request.content.title;
      const body = notification.request.content.body;
      const data = notification.request.content.data; // Backend có thể gửi data ngầm

      // Phân loại thông báo để hiện màu sắc tương ứng
      let toastType = 'glowInfo';
      if (title.toLowerCase().includes('thành công') || title.toLowerCase().includes('cộng')) {
        toastType = 'glowSuccess';
      } else if (title.toLowerCase().includes('thất bại') || title.toLowerCase().includes('từ chối')) {
        toastType = 'glowError';
      }

      // Kích hoạt trượt Pop-up từ trên xuống
      Toast.show({
        type: toastType,
        text1: title,
        text2: body,
        position: 'top',
        visibilityTime: 4000, // Hiện 4 giây rồi tự vuốt lên
      });
    });

    // Clean up listener khi đóng App
    return () => {
      if (notificationListener && typeof notificationListener.remove === 'function') {
        notificationListener.remove();
      }
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AppNavigator />
      
      {/* 4. Đặt Toast nằm ngoài cùng (dưới AppNavigator) để nó luôn nổi đè lên mọi màn hình */}
      <Toast config={toastConfig} />
    </SafeAreaProvider>
  );
}