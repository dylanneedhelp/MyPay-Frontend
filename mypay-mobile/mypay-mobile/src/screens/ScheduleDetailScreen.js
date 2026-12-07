import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../configs/theme';
import ScheduleDetailCard from '../components/ScheduleDetail/ScheduleDetailCard';

const ScheduleDetailScreen = ({ route, navigation }) => {
  const { schedule, isPayable } = route.params;

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '0';
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const totalAmount = schedule.principalDue + schedule.interestDue + schedule.penaltyFee;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi Tiết Kỳ {schedule.installmentNumber}</Text>
        <View style={{ width: 38 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScheduleDetailCard 
          schedule={schedule}
          totalAmount={totalAmount}
          formatCurrency={formatCurrency}
        />

        {schedule.status !== 'PAID' && (
          <View style={styles.actionContainer}>
            <TouchableOpacity 
              style={[styles.btnPrimary, !isPayable && styles.btnDisabled]} 
              activeOpacity={0.85}
              disabled={!isPayable}
              onPress={() => navigation.navigate('Repayment', { schedule, totalAmount })}
            >
              <Text style={styles.btnPrimaryText}>THANH TOÁN NGAY</Text>
            </TouchableOpacity>
            {!isPayable && (
              <Text style={styles.warningText}>Vui lòng thanh toán các kỳ trước đó để mở khóa.</Text>
            )}
          </View>
        )}
      </ScrollView>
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
  headerTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary, letterSpacing: -0.3 },
  content: { padding: 20 },
  actionContainer: { marginTop: 24 },
  btnPrimary: {
    backgroundColor: theme.colors.primary,
    borderRadius: 19,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnDisabled: { backgroundColor: theme.colors.placeholder },
  btnPrimaryText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
  warningText: { textAlign: 'center', color: theme.colors.error, fontSize: 13, marginTop: 12, fontWeight: '500' }
});

export default ScheduleDetailScreen;