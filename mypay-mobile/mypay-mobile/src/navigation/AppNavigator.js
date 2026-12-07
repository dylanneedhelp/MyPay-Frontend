//AppNavigator.js
import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/useAuthStore';

// Import Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import VerifyCodeScreen from '../screens/VerifyCodeScreen';
import CreateProfileScreen from '../screens/CreateProfileScreen';
import HomeScreen from '../screens/HomeScreen';
import MainTabNavigator from './MainTabNavigator';
import TopUpWithdrawScreen from '../screens/TopUpWithdrawScreen';
import TransferScreen from '../screens/TransferScreen';
import NotificationScreen from '../screens/NotificationScreen';
import LinkedBankScreen from '../screens/LinkedBankScreen';
import ApplyLoanScreen from '../screens/ApplyLoanScreen';
import MaintenanceScreen from '../screens/MaintenanceScreen';
import PersonalProfileScreen from '../screens/PersonalProfileScreen';
import CreateKycScreen from '../screens/CreateKycScreen';
import MyKycScreen from '../screens/MyKycScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import AuthLoadingScreen from '../screens/AuthLoadingScreen';
import LoanDetailScreen from '../screens/LoanDetailScreen';
import ScheduleDetailScreen from '../screens/ScheduleDetailScreen';
import RepaymentScreen from '../screens/RepaymentScreen';
import TransactionResultScreen from '../screens/TransactionResultScreen';
import EmployeeAttendanceScreen from '../screens/EmployeeAttendanceScreen';
import AdminNoticeScreen from '../screens/AdminNoticeScreen';
import SupportScreen from '../screens/SupportScreen';
import CreateTicketScreen from '../screens/CreateTicketScreen';
import TicketDetailScreen from '../screens/TicketDetailScreen';
import { navigationRef } from './RootNavigation';
const Stack = createNativeStackNavigator();
const MIN_SPLASH_DURATION = 2000;
const FADE_DURATION = 450; // Thời gian fade transition (ms)

const AppNavigator = () => {
  const { accessToken, isLoading, checkAuth } = useAuthStore();
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  useEffect(() => {
    checkAuth();
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, MIN_SPLASH_DURATION);

    return () => clearTimeout(timer);
  }, []);

  const isReady = !isLoading && minTimeElapsed;

  // Khi chưa sẵn sàng (đang tải auth hoặc chưa hết thời gian splash tối thiểu): hiển thị Splash Screen
  if (!isReady) {
    return <SplashScreen />;
  }

  return (
    <View style={styles.root}>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {accessToken == null ? (
            // LUỒNG CHƯA ĐĂNG NHẬP
            <Stack.Group>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
              <Stack.Screen name="VerifyCode" component={VerifyCodeScreen} />
            </Stack.Group>
          ) : (
            // LUỒNG ĐÃ ĐĂNG NHẬP
            <Stack.Group>
              <Stack.Screen name="AuthLoading" component={AuthLoadingScreen} />
              <Stack.Screen name="CreateProfile" component={CreateProfileScreen} />
              <Stack.Screen name="MainTabs" component={MainTabNavigator} />
              <Stack.Screen name="TopUpWithdraw" component={TopUpWithdrawScreen} />
              <Stack.Screen name="Transfer" component={TransferScreen} />
              <Stack.Screen name="Notification" component={NotificationScreen} />
              <Stack.Screen name="LinkedBank" component={LinkedBankScreen} />
              <Stack.Screen name="ApplyLoan" component={ApplyLoanScreen} />
              <Stack.Screen name="Maintenance" component={MaintenanceScreen} />
              <Stack.Screen name="PersonalProfile" component={PersonalProfileScreen} />
              <Stack.Screen name="CreateKyc" component={CreateKycScreen} />
              <Stack.Screen name="MyKyc" component={MyKycScreen} />
              <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
              <Stack.Screen name="LoanDetail" component={LoanDetailScreen} />
              <Stack.Screen name="ScheduleDetail" component={ScheduleDetailScreen} />
              <Stack.Screen name="Repayment" component={RepaymentScreen} />
              <Stack.Screen name="TransactionResult" component={TransactionResultScreen} />
              <Stack.Screen name="EmployeeAttendance" component={EmployeeAttendanceScreen} />
              <Stack.Screen name="AdminNotice" component={AdminNoticeScreen} />
              <Stack.Screen name="Support" component={SupportScreen} />
              <Stack.Screen name="CreateTicket" component={CreateTicketScreen} />
              <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
            </Stack.Group>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f4f5f6',
  },
});

export default AppNavigator;