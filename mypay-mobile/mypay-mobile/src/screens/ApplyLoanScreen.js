import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, StatusBar, ScrollView, Animated, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import SkeletonForm from '../components/ApplyLoan/SkeletonForm';
import LoanStepper from '../components/ApplyLoan/LoanStepper';
import LoanStep1 from '../components/ApplyLoan/LoanStep1';
import LoanStep2 from '../components/ApplyLoan/LoanStep2';
import TermSelectorModal from '../components/ApplyLoan/TermSelectorModal';

const { height: screenHeight } = Dimensions.get('window');
const ALLOWED_TERMS = [3, 6, 9, 12, 18, 24, 36, 48, 60];

const ApplyLoanScreen = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(1);

  const [requestedAmount, setRequestedAmount] = useState('');
  const [termMonths, setTermMonths] = useState(null); 
  const [purpose, setPurpose] = useState('');
  const [interestMethod, setInterestMethod] = useState('REDUCING_BALANCE'); // 'REDUCING_BALANCE' | 'FLAT_RATE'
  const [activeRates, setActiveRates] = useState([]);
  
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [occupation, setOccupation] = useState('');
  const [referenceName, setReferenceName] = useState('');
  const [referencePhone, setReferencePhone] = useState('');
  const [incomeProof, setIncomeProof] = useState(null); 
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  
  const [modalVisible, setModalVisible] = useState(false); 
  const [renderModal, setRenderModal] = useState(false);
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslateY = useRef(new Animated.Value(screenHeight)).current;

  // Lấy danh sách bảng lãi suất tham chiếu từ ngân hàng MyPay
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await axiosClient.get('/loans/interest-rates');
        if (res.code === 1000 && res.data) {
          setActiveRates(res.data);
        }
      } catch (err) {
        console.warn('Lỗi tải bảng lãi suất tham chiếu:', err);
      }
    };
    fetchRates();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (modalVisible) {
      setRenderModal(true);
      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(sheetTranslateY, { toValue: 0, speed: 14, bounciness: 4, useNativeDriver: true })
      ]).start();
    } else if (renderModal) {
      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(sheetTranslateY, { toValue: screenHeight, duration: 250, useNativeDriver: true })
      ]).start(() => setRenderModal(false));
    }
  }, [modalVisible]);

  const formatNumberInput = (text, setter) => {
    const rawValue = text.replace(/\D/g, '');
    const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    setter(formattedValue);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setIncomeProof(result.assets[0]);
    }
  };

  const handleBackPress = () => {
    if (currentStep === 2) {
      setCurrentStep(1); 
    } else {
      navigation.goBack(); 
    }
  };

  const handleNextStep = () => {
    const rawAmount = Number(requestedAmount.replace(/\./g, ''));
    if (!rawAmount || !termMonths || !purpose) {
      Alert.alert('Thiếu thông tin', 'Vui lòng điền đầy đủ thông tin nhu cầu vay.');
      return;
    }
    setCurrentStep(2);
  };

  const handleApply = async () => {
    const rawAmount = Number(requestedAmount.replace(/\./g, ''));
    const rawIncome = Number(monthlyIncome.replace(/\./g, ''));

    if (!rawIncome || !occupation || !referenceName || !referencePhone) {
      Alert.alert('Thiếu thông tin', 'Vui lòng điền đầy đủ các thông tin bắt buộc để thẩm định.');
      return;
    }
    if (!incomeProof) {
      Alert.alert('Thiếu chứng từ', 'Vui lòng tải lên ảnh chụp chứng minh thu nhập (Bảng lương/Sao kê).');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('requestedAmount', rawAmount);
      formData.append('termMonths', termMonths);
      formData.append('purpose', purpose);
      formData.append('monthlyIncome', rawIncome);
      formData.append('occupation', occupation);
      formData.append('referenceName', referenceName);
      formData.append('referencePhone', referencePhone);
      formData.append('interestMethod', interestMethod);
      
      formData.append('incomeProofFile', {
        uri: incomeProof.uri,
        type: 'image/jpeg',
        name: 'income_proof.jpg',
      });

      const res = await axiosClient.post('/loans/apply', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.code === 1000) {
        Alert.alert('Thành công', res.data, [
          { text: 'Xem hồ sơ', onPress: () => navigation.navigate('MainTabs', { screen: 'Khoản vay' }) }
        ]);
      } else {
        Alert.alert('Thất bại', res.message);
      }
    } catch (error) {
      Alert.alert('Lỗi', error.response?.data?.message || 'Không thể tạo hồ sơ vay');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Đăng ký vay</Text>
        <View style={{ width: 38 }} /> 
      </View>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          contentContainerStyle={styles.content} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {initialLoading ? (
            <SkeletonForm />
          ) : (
            <View style={styles.card}>
              <LoanStepper currentStep={currentStep} />

              {currentStep === 1 && (
                <LoanStep1 
                  requestedAmount={requestedAmount}
                  setRequestedAmount={setRequestedAmount}
                  formatNumberInput={formatNumberInput}
                  termMonths={termMonths}
                  setModalVisible={setModalVisible}
                  purpose={purpose}
                  setPurpose={setPurpose}
                  interestMethod={interestMethod}
                  setInterestMethod={setInterestMethod}
                  activeRates={activeRates}
                  handleNextStep={handleNextStep}
                />
              )}

              {currentStep === 2 && (
                <LoanStep2 
                  occupation={occupation}
                  setOccupation={setOccupation}
                  monthlyIncome={monthlyIncome}
                  setMonthlyIncome={setMonthlyIncome}
                  formatNumberInput={formatNumberInput}
                  referenceName={referenceName}
                  setReferenceName={setReferenceName}
                  referencePhone={referencePhone}
                  setReferencePhone={setReferencePhone}
                  pickImage={pickImage}
                  incomeProof={incomeProof}
                  isSubmitting={isSubmitting}
                  handleApply={handleApply}
                />
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <TermSelectorModal 
        renderModal={renderModal}
        setModalVisible={setModalVisible}
        overlayOpacity={overlayOpacity}
        sheetTranslateY={sheetTranslateY}
        ALLOWED_TERMS={ALLOWED_TERMS}
        termMonths={termMonths}
        setTermMonths={setTermMonths}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  backBtn: { width: 38, height: 38, borderRadius: 8, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e5e5', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 19, fontWeight: '700', color: '#14151c', letterSpacing: -0.4 },
  content: { paddingHorizontal: 16, paddingVertical: 18, paddingBottom: 48 },
  card: { 
    backgroundColor: '#ffffff', 
    borderRadius: 24, 
    padding: 20, 
    borderWidth: 1, 
    borderColor: '#e5e5e5',
  },
});

export default ApplyLoanScreen;