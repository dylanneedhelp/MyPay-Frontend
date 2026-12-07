import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  Animated,
  Dimensions,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import axiosClient from '../api/axiosClient';
import { useAuthStore } from '../store/useAuthStore';

const { width } = Dimensions.get('window');
const SCAN_BOX_SIZE = Math.round(width * 0.76);

const EmployeeAttendanceScreen = () => {
  const { user, logout } = useAuthStore();
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();

  // Scanning states: 'SCANNING' | 'SUCCESS' | 'FAILED'
  const [screenState, setScreenState] = useState('SCANNING');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Fallback modal for manual input
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualToken, setManualToken] = useState('');

  // Leave request modal states
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('ANNUAL_LEAVE'); // ANNUAL_LEAVE | SICK_LEAVE | UNPAID_LEAVE
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [leaveReason, setLeaveReason] = useState('');
  const [isSubmittingLeave, setIsSubmittingLeave] = useState(false);

  // Scanner laser animation
  const laserAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (screenState === 'SCANNING' && isFocused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(laserAnim, {
            toValue: SCAN_BOX_SIZE - 6,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(laserAnim, {
            toValue: 0,
            duration: 1800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      laserAnim.stopAnimation();
    }
  }, [screenState, isFocused]);

  // Format role label
  const getRoleBadge = (roles) => {
    const list = Array.isArray(roles) ? roles : [roles];
    if (list.includes('APPRAISER')) return { title: 'Thẩm Định Viên', color: '#8b5cf6', bg: '#f3e8ff' };
    if (list.includes('APPROVER')) return { title: 'Duyệt Khoản Vay', color: '#0284c7', bg: '#e0f2fe' };
    if (list.includes('ACCOUNTANT')) return { title: 'Kế Toán Giải Ngân', color: '#059669', bg: '#d1fae5' };
    return { title: 'Nhân Viên MyPay', color: '#4b5563', bg: '#f3f4f6' };
  };

  const roleInfo = getRoleBadge(user?.roles);

  // Core API call: Scan Dynamic QR
  const executeScan = async (qrToken) => {
    if (!qrToken || isProcessing) return;

    try {
      setIsProcessing(true);
      setErrorMessage('');

      const response = await axiosClient.post('/employees/attendance/scan-dynamic-qr', {
        qrToken: qrToken.trim(),
        note: 'Chấm công qua MyPay Mobile App',
      });

      if (response.code === 200 && response.data) {
        setResultData(response.data);
        setScreenState('SUCCESS');
      } else {
        setErrorMessage(response.message || 'Mã QR không hợp lệ hoặc đã hết hạn.');
        setScreenState('FAILED');
      }
    } catch (error) {
      console.log('Lỗi quét QR chấm công:', error);
      const serverMsg =
        error.response?.data?.message || error.message || 'Không thể kết nối đến máy chủ chấm công.';
      setErrorMessage(serverMsg);
      setScreenState('FAILED');
    } finally {
      setIsProcessing(false);
    }
  };

  // Camera barcode scanned event
  const handleBarcodeScanned = ({ data }) => {
    if (isProcessing || screenState !== 'SCANNING') return;
    if (data) {
      executeScan(data);
    }
  };

  // Manual token submission
  const handleManualSubmit = () => {
    if (!manualToken.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập hoặc dán chuỗi mã QR.');
      return;
    }
    setIsManualModalOpen(false);
    const token = manualToken.trim();
    setManualToken('');
    executeScan(token);
  };

  // Handle Leave Request submission
  const handleSubmitLeave = async () => {
    if (!startDate || !endDate) {
      Alert.alert('Lỗi', 'Vui lòng chọn ngày bắt đầu và ngày kết thúc nghỉ phép.');
      return;
    }
    if (!leaveReason.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập lý do xin nghỉ phép.');
      return;
    }

    try {
      setIsSubmittingLeave(true);
      const response = await axiosClient.post('/employees/attendance/leave', {
        leaveType,
        startDate: startDate.trim(),
        endDate: endDate.trim(),
        reason: leaveReason.trim(),
      });

      if (response.code === 200) {
        Alert.alert('Thành công', response.message || 'Đơn xin nghỉ phép đã được nộp thành công!');
        setIsLeaveModalOpen(false);
        setLeaveReason('');
      } else {
        Alert.alert('Không thành công', response.message || 'Không thể tạo đơn nghỉ phép.');
      }
    } catch (err) {
      console.log('Lỗi nộp đơn nghỉ phép:', err);
      const msg = err.response?.data?.message || 'Có lỗi xảy ra khi nộp đơn nghỉ phép.';
      Alert.alert('Lỗi', msg);
    } finally {
      setIsSubmittingLeave(false);
    }
  };

  // Reset to Scan Again
  const handleRetry = () => {
    setErrorMessage('');
    setResultData(null);
    setScreenState('SCANNING');
  };

  // Confirm logout
  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất tài khoản nhân viên?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: () => logout() },
    ]);
  };

  // Format time display
  const formatTime = (isoString) => {
    if (!isoString) return '--:--';
    const d = new Date(isoString);
    return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* 1. TOP HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : user?.username?.charAt(0).toUpperCase() || 'E'}
            </Text>
          </View>
          <View>
            <Text style={styles.userName} numberOfLines={1}>
              {user?.fullName || user?.username || 'Nhân Viên'}
            </Text>
            <View style={[styles.roleTag, { backgroundColor: roleInfo.bg }]}>
              <Text style={[styles.roleText, { color: roleInfo.color }]}>{roleInfo.title}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={styles.logoutBtnText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      {/* 2. BODY CONTENT DEPENDING ON STATE */}
      {screenState === 'SCANNING' && (
        <ScrollView contentContainerStyle={styles.scanContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.titleSection}>
            <Text style={styles.mainTitle}>Quét Mã QR Chấm Công</Text>
            <Text style={styles.subTitle}>
              Hướng camera vào mã QR động đang hiển thị trên màn hình Kiosk tại sảnh lễ tân
            </Text>
          </View>

          {/* SCANNER CONTAINER */}
          <View style={styles.scannerWrapper}>
            {!permission ? (
              <View style={styles.placeholderBox}>
                <ActivityIndicator size="large" color="#050505" />
                <Text style={styles.placeholderText}>Đang tải Camera...</Text>
              </View>
            ) : !permission.granted ? (
              <View style={styles.placeholderBox}>
                <Ionicons name="camera-outline" size={48} color="#737577" />
                <Text style={styles.permissionTitle}>Chưa cấp quyền Camera</Text>
                <Text style={styles.permissionDesc}>
                  Ứng dụng cần quyền Camera để quét mã QR chấm công văn phòng.
                </Text>
                <TouchableOpacity style={styles.grantBtn} onPress={requestPermission}>
                  <Text style={styles.grantBtnText}>Cấp Quyền Camera</Text>
                </TouchableOpacity>
              </View>
            ) : isFocused ? (
              <View style={styles.cameraContainer}>
                {/* CAMERAVIEW WITH EXPLICIT DIMENSIONS */}
                <CameraView
                  facing="back"
                  barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                  }}
                  onBarcodeScanned={isProcessing ? undefined : handleBarcodeScanned}
                  onCameraReady={() => setIsCameraReady(true)}
                  style={styles.cameraPreview}
                />

                {/* OVERLAY VIEWFINDER ON TOP OF CAMERA */}
                <View style={styles.viewFinder} pointerEvents="none">
                  <View style={[styles.corner, styles.topLeft]} />
                  <View style={[styles.corner, styles.topRight]} />
                  <View style={[styles.corner, styles.bottomLeft]} />
                  <View style={[styles.corner, styles.bottomRight]} />

                  {/* LASER LINE ANIMATION */}
                  <Animated.View
                    style={[
                      styles.laserLine,
                      {
                        transform: [{ translateY: laserAnim }],
                      },
                    ]}
                  />
                </View>

                {isProcessing && (
                  <View style={styles.processingOverlay}>
                    <ActivityIndicator size="large" color="#d3fb52" />
                    <Text style={styles.processingText}>Đang xác thực mã QR...</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.placeholderBox}>
                <Text style={styles.placeholderText}>Camera đang tạm dừng</Text>
              </View>
            )}
          </View>

          {/* ANTI-CHEAT BADGE */}
          <View style={styles.antiCheatBanner}>
            <Ionicons name="shield-checkmark" size={18} color="#10b981" />
            <Text style={styles.antiCheatText}>
              Bảo mật Single-Use: Mã QR tự hủy ngay sau khi quét để chống gian lận
            </Text>
          </View>

          {/* ACTIONS ROW: ĐĂNG KÝ NGHỈ PHÉP & MANUAL FALLBACK */}
          <View style={styles.actionButtonRow}>
            <TouchableOpacity
              style={styles.leaveActionBtn}
              onPress={() => setIsLeaveModalOpen(true)}
              disabled={isProcessing}
              activeOpacity={0.8}
            >
              <Ionicons name="calendar-outline" size={16} color="#050505" />
              <Text style={styles.leaveActionBtnText}>Đăng Ký Nghỉ Phép</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.manualInputBtn}
              onPress={() => setIsManualModalOpen(true)}
              disabled={isProcessing}
              activeOpacity={0.8}
            >
              <Ionicons name="keypad-outline" size={16} color="#6b7280" />
              <Text style={styles.manualInputBtnText}>Nhập mã QR</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* 3. SUCCESS STATE */}
      {screenState === 'SUCCESS' && (
        <View style={styles.resultContainer}>
          <View style={styles.successIconCircle}>
            <Ionicons name="checkmark-circle" size={80} color="#10b981" />
          </View>

          <Text style={styles.successTitle}>CHẤM CÔNG THÀNH CÔNG!</Text>
          <Text style={styles.successSubtitle}>{resultData?.message || 'Đã ghi nhận điểm danh vào hệ thống'}</Text>

          <View style={styles.resultCard}>
            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Loại Chấm Công:</Text>
              <View style={[styles.typeBadge, resultData?.punchType === 'IN' ? styles.badgeIn : styles.badgeOut]}>
                <Text style={styles.typeBadgeText}>
                  {resultData?.punchType === 'IN' ? '🟢 VÀO CA (CHECK-IN)' : '🔵 RA CA (CHECK-OUT)'}
                </Text>
              </View>
            </View>

            <View style={styles.resultDivider} />

            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Thời Gian:</Text>
              <Text style={styles.resultValue}>{formatTime(resultData?.punchTime)}</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Ngày:</Text>
              <Text style={styles.resultValue}>{formatDate(resultData?.punchTime)}</Text>
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultLabel}>Trạng Thái:</Text>
              <Text
                style={[
                  styles.resultValue,
                  { color: resultData?.status === 'ON_TIME' ? '#10b981' : '#f59e0b', fontWeight: '700' },
                ]}
              >
                {resultData?.status === 'ON_TIME' ? 'Đúng Giờ' : 'Đi Muộn / Về Sớm'}
              </Text>
            </View>

            {resultData?.punchType === 'OUT' && (
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Số Giờ Làm Tích Lũy:</Text>
                <Text style={[styles.resultValue, { color: '#050505', fontWeight: '800' }]}>
                  {resultData?.totalWorkHours || 0} giờ
                </Text>
              </View>
            )}
          </View>

          <View style={styles.resultActionGroup}>
            <TouchableOpacity style={styles.primaryActionBtn} onPress={handleRetry} activeOpacity={0.85}>
              <Ionicons name="scan-outline" size={20} color="#050505" />
              <Text style={styles.primaryActionBtnText}>Quét Tiếp Lượt Mới</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryActionBtn} onPress={handleLogout} activeOpacity={0.85}>
              <Ionicons name="log-out-outline" size={20} color="#4b5563" />
              <Text style={styles.secondaryActionBtnText}>Đăng Xuất</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* 4. FAILED STATE */}
      {screenState === 'FAILED' && (
        <View style={styles.resultContainer}>
          <View style={styles.failedIconCircle}>
            <Ionicons name="alert-circle" size={80} color="#ef4444" />
          </View>

          <Text style={styles.failedTitle}>CHẤM CÔNG THẤT BẠI!</Text>
          <Text style={styles.failedSubtitle}>Hệ thống không thể xác nhận lượt chấm công này</Text>

          <View style={styles.errorCard}>
            <Ionicons name="warning-outline" size={22} color="#ef4444" style={{ marginTop: 2 }} />
            <Text style={styles.errorCardText}>
              {errorMessage || 'Mã QR đã hết hạn hoặc đã được sử dụng bởi người khác. Vui lòng quét mã mới tại trạm Kiosk.'}
            </Text>
          </View>

          <Text style={styles.errorHint}>
            Gợi ý: Trạm Kiosk tại quầy lễ tân phát sinh mã QR mới liên tục mỗi 60 giây và sau mỗi lượt quét. Hãy hướng camera vào mã QR đang chiếu trên màn hình.
          </Text>

          <View style={styles.resultActionGroup}>
            <TouchableOpacity style={styles.retryBtn} onPress={handleRetry} activeOpacity={0.85}>
              <Ionicons name="refresh-outline" size={20} color="#ffffff" />
              <Text style={styles.retryBtnText}>Thử Lại Ngay</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.secondaryActionBtn} onPress={handleLogout} activeOpacity={0.85}>
              <Ionicons name="log-out-outline" size={20} color="#4b5563" />
              <Text style={styles.secondaryActionBtnText}>Đăng Xuất</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* 5. MANUAL INPUT MODAL */}
      <Modal visible={isManualModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nhập Chuỗi Mã QR</Text>
              <TouchableOpacity onPress={() => setIsManualModalOpen(false)}>
                <Ionicons name="close-circle-outline" size={24} color="#737577" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDesc}>
              Dán hoặc nhập chuỗi token bắt đầu bằng MYPAY:ATTENDANCE:...
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="MYPAY:ATTENDANCE:..."
              value={manualToken}
              onChangeText={setManualToken}
              autoCapitalize="none"
              autoCorrect={false}
              multiline
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsManualModalOpen(false)}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleManualSubmit}
              >
                <Text style={styles.modalSubmitText}>Xác Nhận</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 6. LEAVE REQUEST MODAL */}
      <Modal visible={isLeaveModalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Đăng Ký Nghỉ Phép</Text>
              <TouchableOpacity onPress={() => setIsLeaveModalOpen(false)}>
                <Ionicons name="close-circle-outline" size={24} color="#737577" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalDesc}>
              Điền thông tin xin nghỉ phép để hệ thống tự động cập nhật vào bảng công và tính lương tháng.
            </Text>

            {/* LEAVE TYPE PILLS */}
            <Text style={styles.inputLabel}>Loại Nghỉ Phép:</Text>
            <View style={styles.typePillRow}>
              <TouchableOpacity
                style={[styles.typePill, leaveType === 'ANNUAL_LEAVE' && styles.typePillActive]}
                onPress={() => setLeaveType('ANNUAL_LEAVE')}
              >
                <Text style={[styles.typePillText, leaveType === 'ANNUAL_LEAVE' && styles.typePillTextActive]}>
                  Phép Năm
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typePill, leaveType === 'SICK_LEAVE' && styles.typePillActive]}
                onPress={() => setLeaveType('SICK_LEAVE')}
              >
                <Text style={[styles.typePillText, leaveType === 'SICK_LEAVE' && styles.typePillTextActive]}>
                  Nghỉ Ốm
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typePill, leaveType === 'UNPAID_LEAVE' && styles.typePillActive]}
                onPress={() => setLeaveType('UNPAID_LEAVE')}
              >
                <Text style={[styles.typePillText, leaveType === 'UNPAID_LEAVE' && styles.typePillTextActive]}>
                  Không Lương
                </Text>
              </TouchableOpacity>
            </View>

            {/* DATE INPUTS */}
            <View style={styles.dateInputsRow}>
              <View style={styles.dateInputCol}>
                <Text style={styles.inputLabel}>Từ ngày (YYYY-MM-DD):</Text>
                <TextInput
                  style={styles.singleLineInput}
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="2026-09-08"
                />
              </View>
              <View style={styles.dateInputCol}>
                <Text style={styles.inputLabel}>Đến ngày (YYYY-MM-DD):</Text>
                <TextInput
                  style={styles.singleLineInput}
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="2026-09-08"
                />
              </View>
            </View>

            {/* REASON INPUT */}
            <Text style={styles.inputLabel}>Lý do xin nghỉ:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Nhập lý do chi tiết..."
              value={leaveReason}
              onChangeText={setLeaveReason}
              multiline
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsLeaveModalOpen(false)}
                disabled={isSubmittingLeave}
              >
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleSubmitLeave}
                disabled={isSubmittingLeave}
              >
                {isSubmittingLeave ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.modalSubmitText}>Gửi Đơn Xin Nghỉ</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  // 1. Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#ffffff',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#050505',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#d3fb52',
    fontSize: 18,
    fontWeight: '800',
  },
  userName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#131517',
    maxWidth: width * 0.45,
  },
  roleTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    marginTop: 2,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  logoutBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ef4444',
  },

  // 2. Scan Screen
  scanContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#131517',
    letterSpacing: -0.5,
  },
  subTitle: {
    fontSize: 13,
    color: '#737577',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    paddingHorizontal: 10,
  },

  // Scanner Container & Viewfinder
  scannerWrapper: {
    width: SCAN_BOX_SIZE,
    height: SCAN_BOX_SIZE,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  cameraContainer: {
    width: SCAN_BOX_SIZE,
    height: SCAN_BOX_SIZE,
    position: 'relative',
  },
  cameraPreview: {
    width: SCAN_BOX_SIZE,
    height: SCAN_BOX_SIZE,
  },
  viewFinder: {
    position: 'absolute',
    top: 18,
    left: 18,
    right: 18,
    bottom: 18,
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#d3fb52',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 10,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 10,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 10,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 10,
  },
  laserLine: {
    width: '100%',
    height: 3,
    backgroundColor: '#d3fb52',
    shadowColor: '#d3fb52',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 5,
  },

  processingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 5, 5, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  processingText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
  },

  placeholderBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  placeholderText: {
    color: '#ffffff',
    marginTop: 10,
    fontSize: 13,
  },
  permissionTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  permissionDesc: {
    color: '#a3a3a3',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  grantBtn: {
    backgroundColor: '#d3fb52',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  grantBtnText: {
    color: '#050505',
    fontWeight: '700',
    fontSize: 13,
  },

  // Anti-Cheat Banner
  antiCheatBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 20,
    maxWidth: width * 0.88,
  },
  antiCheatText: {
    fontSize: 12,
    color: '#166534',
    fontWeight: '500',
    flex: 1,
    lineHeight: 16,
  },

  actionButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 18,
    width: '100%',
    paddingHorizontal: 10,
  },
  leaveActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#d3fb52',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 9999,
    shadowColor: '#d3fb52',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  leaveActionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#050505',
  },
  manualInputBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#f4f5f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 9999,
  },
  manualInputBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4b5563',
  },

  // 3. Result States (Success / Failed)
  resultContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  successIconCircle: {
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#10b981',
    letterSpacing: -0.5,
  },
  successSubtitle: {
    fontSize: 14,
    color: '#737577',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  resultCard: {
    width: '100%',
    backgroundColor: '#fafafa',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 18,
    padding: 20,
    marginBottom: 28,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  resultDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
  resultLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  resultValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '600',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  badgeIn: {
    backgroundColor: '#dcfce7',
  },
  badgeOut: {
    backgroundColor: '#e0f2fe',
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },

  resultActionGroup: {
    width: '100%',
    gap: 12,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#d3fb52',
    paddingVertical: 15,
    borderRadius: 14,
    shadowColor: '#d3fb52',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryActionBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#050505',
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#f4f5f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingVertical: 15,
    borderRadius: 14,
  },
  secondaryActionBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4b5563',
  },

  // Failed state
  failedIconCircle: {
    marginBottom: 12,
  },
  failedTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ef4444',
    letterSpacing: -0.5,
  },
  failedSubtitle: {
    fontSize: 14,
    color: '#737577',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  errorCard: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  errorCardText: {
    fontSize: 14,
    color: '#b91c1c',
    fontWeight: '600',
    flex: 1,
    lineHeight: 20,
  },
  errorHint: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 28,
    paddingHorizontal: 10,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#050505',
    paddingVertical: 15,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  retryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#131517',
  },
  modalDesc: {
    fontSize: 13,
    color: '#737577',
    marginBottom: 16,
    lineHeight: 18,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: '#131517',
    minHeight: 80,
    textAlignVertical: 'top',
    backgroundColor: '#f9fafb',
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
  },
  modalCancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  modalCancelText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  modalSubmitBtn: {
    backgroundColor: '#050505',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  modalSubmitText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '700',
  },

  // Leave Modal form styles
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
    marginBottom: 6,
  },
  typePillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    alignItems: 'center',
  },
  typePillActive: {
    backgroundColor: '#050505',
    borderColor: '#050505',
  },
  typePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4b5563',
  },
  typePillTextActive: {
    color: '#d3fb52',
    fontWeight: '700',
  },
  dateInputsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateInputCol: {
    flex: 1,
  },
  singleLineInput: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#131517',
    backgroundColor: '#f9fafb',
  },
});

export default EmployeeAttendanceScreen;
