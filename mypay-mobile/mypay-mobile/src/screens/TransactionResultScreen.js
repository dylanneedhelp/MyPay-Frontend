import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, StatusBar, Animated, BackHandler } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import TransactionResultCard from '../components/TransactionResult/TransactionResultCard';

const TransactionResultScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current; 

  const initialParams = route.params || {};

  const [currentStatus, setCurrentStatus] = useState(initialParams.status || 'SUCCESS');
  const [title, setTitle] = useState(initialParams.title || 'Giao dịch thành công');
  const [message, setMessage] = useState(initialParams.message || '');
  const [time, setTime] = useState(initialParams.time || new Date().toLocaleString('vi-VN'));
  const [details, setDetails] = useState(initialParams.details || []);

  const { pollingUrl, amount } = initialParams;

  const isSuccess = currentStatus === 'SUCCESS' || currentStatus === 'PAID';
  const isFailed = currentStatus === 'FAILED' || currentStatus === 'UNPAID';
  const isPending = currentStatus === 'PENDING' || currentStatus === 'PROCESSING';

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true })
    ]).start();

    const backAction = () => { goHome(); return true; };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    let intervalId;

    if (isPending && pollingUrl) {
      intervalId = setInterval(async () => {
        try {
          const res = await axiosClient.get(pollingUrl);
          if (res.code === 1000) {
            const newStatus = res.data; 
            
            if (newStatus === 'PAID' || newStatus === 'SUCCESS') {
              clearInterval(intervalId);
              triggerStatusChangeAnimation('SUCCESS');
            } else if (newStatus === 'UNPAID' || newStatus === 'FAILED') {
              clearInterval(intervalId);
              triggerStatusChangeAnimation('FAILED');
            }
          }
        } catch (error) {
          console.log("Polling error:", error);
          clearInterval(intervalId);
          triggerStatusChangeAnimation('FAILED', 'Không thể xác nhận trạng thái giao dịch.');
        }
      }, 1500); 
    }

    return () => clearInterval(intervalId);
  }, [isPending, pollingUrl]);

  const triggerStatusChangeAnimation = (newStatus, customMessage) => {
    Animated.sequence([
      Animated.timing(rotateAnim, { toValue: 1, duration: 200, useNativeDriver: true }), 
      Animated.timing(rotateAnim, { toValue: 0, duration: 200, useNativeDriver: true })  
    ]).start();

    setTimeout(() => {
      setCurrentStatus(newStatus);
      if (newStatus === 'SUCCESS') {
        setTitle('Thanh toán thành công');
        setMessage('Giao dịch của bạn đã được xử lý hoàn tất.');
      } else {
        setTitle('Giao dịch thất bại');
        setMessage(customMessage || 'Có lỗi xảy ra trong quá trình xử lý. Số dư của bạn được bảo toàn.');
      }
      setTime(new Date().toLocaleString('vi-VN'));
    }, 200);
  };

  const formatCurrency = (val) => val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  const goHome = () => {
    navigation.popToTop();
  };

  let bgColor = '#ecfdf5'; 
  let iconColor = '#10b981';
  let iconName = 'checkmark';

  if (isPending) {
    bgColor = '#fef0e8'; 
    iconColor = '#ec660d';
    iconName = 'hourglass-outline'; 
  } else if (isFailed) {
    bgColor = '#fef2f2'; 
    iconColor = '#ef4444';
    iconName = 'close';
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.content}>
        <TransactionResultCard 
          fadeAnim={fadeAnim}
          scaleAnim={scaleAnim}
          rotateAnim={rotateAnim}
          bgColor={bgColor}
          iconColor={iconColor}
          iconName={iconName}
          title={title}
          amount={amount}
          isSuccess={isSuccess}
          isPending={isPending}
          formatCurrency={formatCurrency}
          message={message}
          time={time}
          details={details}
        />
      </View>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.primaryBtn, isPending && styles.disabledBtn]} 
          onPress={goHome}
          activeOpacity={0.85}
          disabled={isPending} 
        >
          <Text style={styles.primaryBtnText}>{isPending ? 'ĐANG XỬ LÝ...' : 'VỀ TRANG CHỦ'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  footer: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 16 },
  primaryBtn: { backgroundColor: theme.colors.primary, borderRadius: 19, paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  disabledBtn: { backgroundColor: theme.colors.placeholder, opacity: 0.8 },
  primaryBtnText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '700', letterSpacing: 0.5 }
});

export default TransactionResultScreen;