import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar, Animated, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import axiosClient from '../api/axiosClient';
import AnimatedBackground from '../components/AnimatedBackground';
import LogoMyPay from '../../assets/LOGOMYPAY.jpg';

const SLOGANS = [
  "Mọi tài sản tài chính.\nQuy tụ một nơi.",
  "Ngân hàng thông minh.\nKhông rào cản.",
  "Gia sản của bạn.\nĐồng bộ hoàn hảo.",
  "Tín dụng siêu tốc.\nKhông giới hạn."
];

const SkeletonHome = () => {
  const fadeAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0.3, duration: 800, useNativeDriver: true })
      ])
    ).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <View style={styles.heroSection}>
        <View style={styles.newBadgeContainer}>
          <View style={[styles.skeletonBlock, { width: 100, height: 20, borderRadius: 4 }]} />
        </View>
        <View style={styles.sloganContainer}>
          <View style={[styles.skeletonBlock, { width: '80%', height: 34, marginBottom: 8 }]} />
          <View style={[styles.skeletonBlock, { width: '50%', height: 34 }]} />
        </View>
        <View style={[styles.skeletonBlock, { width: 180, height: 16, marginTop: 8 }]} />
      </View>

      <View style={styles.walletCard}>
        <View style={styles.walletHeaderRow}>
          <View style={[styles.skeletonBlock, { width: 120, height: 14 }]} />
          <View style={[styles.skeletonBlock, { width: 70, height: 22, borderRadius: 100 }]} />
        </View>
        <View style={styles.balanceRow}>
          <View style={[styles.skeletonBlock, { width: '60%', height: 40 }]} />
        </View>
        <View style={styles.walletDetailsGrid}>
          <View style={styles.detailItem}>
            <View style={[styles.skeletonBlock, { width: 60, height: 12, marginBottom: 6 }]} />
            <View style={[styles.skeletonBlock, { width: 90, height: 16 }]} />
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailItem}>
            <View style={[styles.skeletonBlock, { width: 60, height: 12, marginBottom: 6 }]} />
            <View style={[styles.skeletonBlock, { width: 70, height: 16 }]} />
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

const HomeScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  
  const [wallet, setWallet] = useState(null);
  const [customerName, setCustomerName] = useState(user?.fullName || 'Khách hàng');
  const [loading, setLoading] = useState(true);
  const [showBalance, setShowBalance] = useState(false);
  const [hasUnreadNoti, setHasUnreadNoti] = useState(false); // State quản lý chuông thông báo

  const [sloganIndex, setSloganIndex] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -30, duration: 400, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 0, duration: 300, useNativeDriver: true })
      ]).start(() => {
        setSloganIndex((prevIndex) => (prevIndex + 1) % SLOGANS.length);
        slideAnim.setValue(30);
        
        Animated.parallel([
          Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 1, duration: 500, useNativeDriver: true })
        ]).start();
      });
    }, 4000); 

    return () => clearInterval(interval);
  }, [slideAnim, opacityAnim]);

  const fetchData = async () => {
    try {
      // Tải Ví
      const walletRes = await axiosClient.get('/wallets/my-wallet');
      if (walletRes.code === 1000) setWallet(walletRes.data);

      // Tải Profile
      const profileRes = await axiosClient.get('/customers/customer-profile');
      if (profileRes.code === 1000 && profileRes.data?.fullName) {
        setCustomerName(profileRes.data.fullName);
      }

      // Kiểm tra có thông báo chưa đọc hay không (chỉ cần lấy 10 cái gần nhất để tối ưu)
      const notiRes = await axiosClient.get('/notifications?page=0&size=10');
      if (notiRes.code === 1000 && notiRes.data?.content) {
        const unreadExists = notiRes.data.content.some(item => !item.isRead);
        setHasUnreadNoti(unreadExists);
      }
    } catch (error) {
      console.log('Lỗi tải dữ liệu trang Home:', error);
    } finally {
      setTimeout(() => setLoading(false), 400);
    }
  };

  // Tự động làm mới dữ liệu mỗi khi tab Home được focus
  useFocusEffect(useCallback(() => { fetchData(); }, []));

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const renderActionBtn = (iconName, label, onPress) => (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.actionIconBox}>
        <Ionicons name={iconName} size={20} color="#131517" />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <AnimatedBackground>
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f5f6" />
      
      <View style={styles.topNavBar}>
        <View style={styles.logoRow}>
          <View style={styles.brandSquare}>
            <Image source={LogoMyPay} style={styles.logoImage} />
          </View>
          <Text style={styles.logoText}>mypay</Text>
        </View>
        <TouchableOpacity style={styles.notiButton} onPress={() => navigation.navigate('Notification')} activeOpacity={0.8}>
          <Ionicons name="notifications-outline" size={18} color="#131517" />
          {/* NẾU CÓ THÔNG BÁO CHƯA ĐỌC THÌ MỚI HIỆN CHẤM XANH */}
          {hasUnreadNoti && <View style={styles.notiBadgeDot} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <SkeletonHome />
        ) : (
          <>
            <View style={styles.heroSection}>
              <View style={styles.newBadgeContainer}>
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>HỆ THỐNG HOẠT ĐỘNG</Text>
                </View>
              </View>

              <View style={styles.sloganContainer}>
                <Animated.Text 
                  style={[styles.heroHeadline, { opacity: opacityAnim, transform: [{ translateY: slideAnim }] }]}
                >
                  {SLOGANS[sloganIndex]}
                </Animated.Text>
              </View>

              <Text style={styles.heroSubText}>Chào mừng trở lại, {customerName}</Text>
            </View>

            <View style={styles.walletCard}>
              <View style={styles.walletHeaderRow}>
                <Text style={styles.allCapsLabel}>TỔNG TÀI SẢN</Text>
                <View style={styles.tierPill}>
                  <Text style={styles.tierText}>{wallet?.tier || 'STANDARD'}</Text>
                </View>
              </View>

              <View style={styles.balanceRow}>
                <Text style={styles.balanceText}>
                  {showBalance ? formatCurrency(wallet?.balance) : '••••••••'}
                  {showBalance && <Text style={styles.currencySuffix}> đ</Text>}
                </Text>
                <TouchableOpacity onPress={() => setShowBalance(!showBalance)} style={styles.eyeTouch}>
                  <Ionicons name={showBalance ? "eye-outline" : "eye-off-outline"} size={22} color="#737577" />
                </TouchableOpacity>
              </View>

              <View style={styles.walletDetailsGrid}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailKey}>ĐÓNG BĂNG</Text>
                  <Text style={styles.detailVal}>{formatCurrency(wallet?.frozenBalance)} đ</Text>
                </View>
                <View style={styles.detailDivider} />
                <View style={styles.detailItem}>
                  <Text style={styles.detailKey}>TRẠNG THÁI</Text>
                  <Text style={[styles.detailVal, { color: wallet?.status === 'ACTIVE' ? '#27ae60' : '#e83b47' }]}>
                    {wallet?.status === 'ACTIVE' ? 'HOẠT ĐỘNG' : 'ĐÃ KHÓA'}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}

        <View style={styles.actionsContainer}>
          {renderActionBtn('swap-vertical-outline', 'Nạp / Rút', () => navigation.navigate('TopUpWithdraw'))}
          {renderActionBtn('paper-plane-outline', 'Chuyển tiền', () => navigation.navigate('Transfer'))}
          {renderActionBtn('scan-outline', 'Quét mã', () => navigation.navigate('Maintenance'))}
          {renderActionBtn('card-outline', 'Ngân hàng', () => navigation.navigate('LinkedBank'))}
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Tín dụng & Dịch vụ</Text>
        </View>

        <TouchableOpacity style={styles.featureCard} onPress={() => navigation.navigate('ApplyLoan')} activeOpacity={0.9}>
          <View style={styles.featureIconContainer}>
            <Ionicons name="flash" size={20} color="#ffffff" />
          </View>
          <View style={styles.featureTextCol}>
            <Text style={styles.featureCardTitle}>Vay tiêu dùng siêu tốc</Text>
            <Text style={styles.featureCardSub}>Hạn mức đến 50 triệu • Giải ngân 24/7</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#b3b5b7" />
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
    </AnimatedBackground>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topNavBar: { height: 60, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24 },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  brandSquare: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', marginRight: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#eaeaea' },
  logoImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  logoText: { fontSize: 20, fontWeight: '700', color: '#131517', letterSpacing: -0.5 },
  notiButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#b3b5b7', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  
  // Dấu chấm xanh thông báo mới
  notiBadgeDot: { 
    position: 'absolute', 
    top: 7, 
    right: 8, 
    width: 9, 
    height: 9, 
    borderRadius: 4.5, 
    backgroundColor: '#2e7d32', // Xanh lục
    borderWidth: 1.5,
    borderColor: '#ffffff' // Viền trắng cho nổi bật
  },
  
  scrollContent: { paddingHorizontal: 20, paddingBottom: 48 },
  heroSection: { marginTop: 16, marginBottom: 24 },
  newBadgeContainer: { flexDirection: 'row', marginBottom: 12 },
  newBadge: { backgroundColor: '#defae3', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  newBadgeText: { fontSize: 11, fontWeight: '700', color: '#27ae60', letterSpacing: 1 },
  sloganContainer: { height: 80, overflow: 'hidden', justifyContent: 'center', marginBottom: 8 },
  heroHeadline: { fontSize: 34, fontWeight: '700', color: '#131517', lineHeight: 40, letterSpacing: -0.8 },
  heroSubText: { fontSize: 15, fontWeight: '500', color: '#737577' },
  walletCard: { backgroundColor: '#ffffff', borderRadius: 40, padding: 28, shadowColor: '#000000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.05, shadowRadius: 24, elevation: 4, marginBottom: 24, borderWidth: 1, borderColor: '#eaeaea' },
  walletHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  allCapsLabel: { fontSize: 11, fontWeight: '700', color: '#737577', letterSpacing: 1 },
  tierPill: { backgroundColor: '#f4f5f6', borderRadius: 100, paddingHorizontal: 10, paddingVertical: 4 },
  tierText: { fontSize: 11, fontWeight: '700', color: '#131517', letterSpacing: 0.5 },
  balanceRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  balanceText: { fontSize: 34, fontWeight: '800', color: '#131517', letterSpacing: -1 },
  currencySuffix: { fontSize: 20, fontWeight: '600', color: '#b3b5b7' },
  eyeTouch: { marginLeft: 12, padding: 4 },
  walletDetailsGrid: { flexDirection: 'row', backgroundColor: '#f4f5f6', borderRadius: 16, padding: 16, alignItems: 'center' },
  detailItem: { flex: 1, alignItems: 'center' },
  detailKey: { fontSize: 10, fontWeight: '700', color: '#737577', marginBottom: 4, letterSpacing: 0.5 },
  detailVal: { fontSize: 14, fontWeight: '700', color: '#131517' },
  detailDivider: { width: 1, height: 24, backgroundColor: '#b3b5b7' },
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 36 },
  actionCard: { alignItems: 'center', width: '23%' },
  actionIconBox: { width: 52, height: 52, borderRadius: 19, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#eaeaea', justifyContent: 'center', alignItems: 'center', marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: '#333537', textAlign: 'center' },
  sectionHeaderRow: { marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#131517', letterSpacing: -0.5 },
  featureCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 24, padding: 18, borderWidth: 1, borderColor: '#eaeaea', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 3 },
  featureIconContainer: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#080708', justifyContent: 'center', alignItems: 'center' },
  featureTextCol: { flex: 1, marginLeft: 14 },
  featureCardTitle: { fontSize: 15, fontWeight: '700', color: '#131517', marginBottom: 4, letterSpacing: -0.2 },
  featureCardSub: { fontSize: 13, fontWeight: '500', color: '#737577' },
  skeletonBlock: { backgroundColor: '#eaeaea', borderRadius: 8 }
});

export default HomeScreen;