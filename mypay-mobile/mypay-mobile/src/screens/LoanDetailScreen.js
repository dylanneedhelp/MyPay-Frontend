import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, StatusBar, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import SkeletonDetail from '../components/LoanDetail/SkeletonDetail';
import LoanDetailCard from '../components/LoanDetail/LoanDetailCard';
import ValuationCard from '../components/LoanDetail/ValuationCard';
import ScheduleListCard from '../components/LoanDetail/ScheduleListCard';
import ActionButtons from '../components/LoanDetail/ActionButtons';

const LoanDetailScreen = ({ route, navigation }) => {
  const { application } = route.params; 

  const [valuation, setValuation] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loadingContent, setLoadingContent] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchDetailData();
  }, []);

  const fetchDetailData = async () => {
    try {
      if (['APPROVED', 'SIGNED', 'ACTIVE', 'DISBURSING', 'CLOSED'].includes(application.status)) {
        const valRes = await axiosClient.get(`/admin/loans/applications/${application.id}/valuations`);
        if (valRes.code === 1000) setValuation(valRes.data);
      }

      if (['SIGNED', 'ACTIVE', 'DISBURSING'].includes(application.status)) {
        const loanRes = await axiosClient.get(`/loans/customer/my-loans?page=0&size=1`);
        if (loanRes.code === 1000 && loanRes.data?.content?.length > 0) {
          const myLatestLoan = loanRes.data.content[0];
          const scheduleRes = await axiosClient.get(`/loans/customer/${myLatestLoan.loanId}/schedules?page=0&size=100`);
          if (scheduleRes.code === 1000) setSchedules(scheduleRes.data.content || []);
        }
      }
    } catch (error) {
      console.log('Lỗi tải chi tiết:', error);
    } finally {
      setTimeout(() => setLoadingContent(false), 300);
    }
  };

  const handleAccept = async () => {
    Alert.alert('Xác nhận ký Hợp đồng', 'Bạn đồng ý ký khế ước nhận nợ với các điều khoản đã được phê duyệt?', [
      { text: 'Suy nghĩ thêm', style: 'cancel' },
      { 
        text: 'Đồng ý Ký', 
        onPress: async () => {
          setActionLoading(true);
          try {
            const res = await axiosClient.post(`/loans/${application.id}/accept`, {});
            if (res.code === 1000) {
              Alert.alert('Thành công', 'Đã ký hợp đồng! Hệ thống đang lên lịch trả nợ...');
              application.status = 'SIGNED'; 
              fetchDetailData(); 
            }
          } catch (error) {
            Alert.alert('Lỗi', error.response?.data?.message || 'Không thể xác nhận khoản vay.');
          } finally {
            setActionLoading(false);
          }
        } 
      }
    ]);
  };

  const handleReject = async () => {
    Alert.alert('Từ chối khoản vay', 'Bạn chắc chắn muốn hủy bỏ khoản vay này? Hành động này không thể hoàn tác.', [
      { text: 'Quay lại', style: 'cancel' },
      { 
        text: 'Từ chối', 
        style: 'destructive',
        onPress: async () => {
          setActionLoading(true);
          try {
            const res = await axiosClient.post(`/loans/${application.id}/reject`);
            if (res.code === 1000) {
              Alert.alert('Đã hủy', 'Khoản vay đã được hủy thành công.');
              navigation.goBack();
            }
          } catch (error) {
            Alert.alert('Lỗi', error.response?.data?.message || 'Không thể từ chối khoản vay.');
          } finally {
            setActionLoading(false);
          }
        } 
      }
    ]);
  };

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const getStatusDisplay = (status) => {
    switch(status) {
      case 'APPROVED': return { label: 'ĐÃ DUYỆT', bg: '#e6f4ea', text: '#2e7d32' };
      case 'APPRAISING': return { label: 'ĐANG THẨM ĐỊNH', bg: '#fef0e8', text: '#ec660d' };
      case 'PENDING': return { label: 'CHỜ XỬ LÝ', bg: '#fdf5e6', text: '#b07d00' };
      case 'REJECTED': return { label: 'TỪ CHỐI', bg: '#fdf2f2', text: '#e83b47' };
      case 'CANCELLED': return { label: 'ĐÃ HỦY', bg: theme.colors.background, text: theme.colors.textSecondary };
      case 'SIGNED': return { label: 'ĐÃ KÝ', bg: '#defae3', text: '#27ae60' };
      case 'ACTIVE': return { label: 'ĐANG VAY', bg: '#fae8ff', text: '#cc62d5' };
      case 'CLOSED': return { label: 'ĐÃ TẤT TOÁN', bg: theme.colors.background, text: theme.colors.textPrimary };
      default: return { label: status, bg: theme.colors.background, text: theme.colors.textSecondary };
    }
  };

  const appStatus = getStatusDisplay(application.status);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết hồ sơ</Text>
        <View style={{ width: 38 }} /> 
      </View>

      {loadingContent ? (
        <SkeletonDetail />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          <LoanDetailCard 
            application={application}
            formatCurrency={formatCurrency}
            appStatus={appStatus}
          />

          {application.status === 'REJECTED' && (
            <View style={[styles.card, styles.cardError]}>
              <View style={styles.errorHeader}>
                <Ionicons name="alert-circle" size={20} color={theme.colors.error} />
                <Text style={styles.errorTitle}>Hồ sơ không được phê duyệt</Text>
              </View>
              <Text style={styles.errorReason}>{application.rejectReason || 'Hệ thống đánh giá điểm tín dụng không đạt yêu cầu ở thời điểm hiện tại.'}</Text>
            </View>
          )}

          {application.status === 'CANCELLED' && (
            <View style={styles.card}>
              <Text style={styles.cancelledText}>Hồ sơ này đã được bạn hủy bỏ và không còn hiệu lực.</Text>
            </View>
          )}

          {valuation && (
            <ValuationCard 
              valuation={valuation} 
              formatCurrency={formatCurrency} 
            />
          )}

          {application.status === 'APPROVED' && (
            <ActionButtons 
              actionLoading={actionLoading}
              handleAccept={handleAccept}
              handleReject={handleReject}
            />
          )}

          {schedules.length > 0 && (
            <ScheduleListCard 
              schedules={schedules}
              formatCurrency={formatCurrency}
              navigation={navigation}
            />
          )}

        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { 
    height: 60, flexDirection: 'row', alignItems: 'center', 
    justifyContent: 'space-between', paddingHorizontal: 20 
  },
  backBtn: { 
    width: 38, height: 38, borderRadius: 19, backgroundColor: theme.colors.surface,
    borderWidth: 1, borderColor: theme.colors.placeholder, justifyContent: 'center', alignItems: 'center'
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, letterSpacing: -0.4 },
  content: { padding: 20, paddingBottom: 60 },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 40,
    padding: 28,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.03,
    shadowRadius: 16,
    elevation: 2,
  },
  cardError: {
    backgroundColor: '#fdf2f2',
    borderColor: '#f8d7da',
  },
  errorHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  errorTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.error, marginLeft: 8 },
  errorReason: { fontSize: 14, color: theme.colors.textPrimary, lineHeight: 22 },
  cancelledText: { color: theme.colors.textSecondary, fontSize: 14, fontStyle: 'italic', textAlign: 'center' },
});

export default LoanDetailScreen;