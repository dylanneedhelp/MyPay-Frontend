import React from 'react';
import { StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import TransactionHistoryScreen from '../screens/TransactionHistoryScreen';
import LoanDashboardScreen from '../screens/LoanDashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color }) => {
          let iconName;
          if (route.name === 'Trang chủ') iconName = focused ? 'wallet' : 'wallet-outline';
          else if (route.name === 'Lịch sử') iconName = focused ? 'receipt' : 'receipt-outline';
          else if (route.name === 'Khoản vay') iconName = focused ? 'cash' : 'cash-outline';
          else if (route.name === 'Cá nhân') iconName = focused ? 'person' : 'person-outline';

          // Kích thước icon 22px tinh tế, chuẩn thiết kế gallery
          return <Ionicons name={iconName} size={22} color={color} />;
        },
        tabBarActiveTintColor: '#0a0a0a', // Voltage Magenta pulse
        tabBarInactiveTintColor: '#b3b5b7', // Mist color for quiet states
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
      })}
    >
      <Tab.Screen name="Trang chủ" component={HomeScreen} />
      <Tab.Screen name="Lịch sử" component={TransactionHistoryScreen} />
      <Tab.Screen name="Khoản vay" component={LoanDashboardScreen} />
      <Tab.Screen name="Cá nhân" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#ffffff', // Pure White surface
    borderTopWidth: 1,
    borderTopColor: '#f4f5f6', // Porcelain border (không dùng shadow)
    height: Platform.OS === 'ios' ? 88 : 64, // Không gian rộng rãi, thoáng đãng
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    paddingTop: 10,
    elevation: 0, // Xóa bỏ hoàn toàn shadow trên Android
    shadowOpacity: 0, // Xóa bỏ hoàn toàn shadow trên iOS
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.5, // Tight-tracked feel
    marginTop: 4,
  }
});

export default MainTabNavigator;