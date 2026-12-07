import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Animated, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const formatCurrency = (num) => {
  if (!num || isNaN(num)) return '0';
  return Number(num).toLocaleString('vi-VN');
};

const DEFAULT_RATES = [
  { tierName: 'Dưới 100TR', minAmount: 0, maxAmount: 99999999, interestRate: 28.0 },
  { tierName: '100 - 199TR', minAmount: 100000000, maxAmount: 199999999, interestRate: 24.0 },
  { tierName: '200 - 299TR', minAmount: 200000000, maxAmount: 299999999, interestRate: 20.0 },
  { tierName: '300 - 399TR', minAmount: 300000000, maxAmount: 399999999, interestRate: 18.0 },
  { tierName: '400 - 499TR', minAmount: 400000000, maxAmount: 499999999, interestRate: 16.0 },
  { tierName: '500 - 699TR', minAmount: 500000000, maxAmount: 699999999, interestRate: 14.5 },
  { tierName: '700 - 1.2 TỶ', minAmount: 700000000, maxAmount: 1200000000, interestRate: 13.0 }
];

const LoanStep1 = ({
  requestedAmount,
  setRequestedAmount,
  formatNumberInput,
  termMonths,
  setModalVisible,
  purpose,
  setPurpose,
  interestMethod = 'REDUCING_BALANCE',
  setInterestMethod,
  activeRates = [],
  handleNextStep
}) => {
  const [showAllRates, setShowAllRates] = useState(false);

  // Bảng lãi suất hiển thị (từ API hoặc fallback mặc định)
  const ratesList = useMemo(() => {
    return (activeRates && activeRates.length > 0) ? activeRates : DEFAULT_RATES;
  }, [activeRates]);

  const rawAmount = useMemo(() => {
    return Number(String(requestedAmount || '').replace(/\./g, '')) || 0;
  }, [requestedAmount]);

  // Xác định gói lãi suất phù hợp với số tiền khách đang gõ
  const matchedRateConfig = useMemo(() => {
    if (!rawAmount || ratesList.length === 0) return null;
    return ratesList.find(r => rawAmount >= Number(r.minAmount) && rawAmount <= Number(r.maxAmount)) 
      || ratesList[ratesList.length - 1];
  }, [rawAmount, ratesList]);

  // Tính toán dự toán khoản vay trực tiếp (Loan Simulator)
  const simulation = useMemo(() => {
    if (!rawAmount || !termMonths) return null;

    const annualRate = matchedRateConfig ? Number(matchedRateConfig.interestRate) : 24.0;
    const monthlyRate = annualRate / 1200; // r = Rate / 12 / 100
    const n = Number(termMonths);
    const principalPerMonth = Math.round(rawAmount / n);

    if (interestMethod === 'FLAT_RATE') {
      // Lãi suất phẳng cố định: Tiền lãi tính trên gốc ban đầu không đổi
      const fixedMonthlyInterest = Math.round(rawAmount * monthlyRate);
      const fixedMonthlyTotal = principalPerMonth + fixedMonthlyInterest;
      const totalInterest = fixedMonthlyInterest * n;
      const totalRepay = rawAmount + totalInterest;

      return {
        annualRate,
        isFlat: true,
        monthlyPaymentFixed: fixedMonthlyTotal,
        principalPerMonth,
        monthlyInterest: fixedMonthlyInterest,
        totalInterest,
        totalRepay
      };
    } else {
      // Dư nợ giảm dần: Tháng 1 trả cao nhất, các tháng sau giảm dần
      const firstMonthInterest = Math.round(rawAmount * monthlyRate);
      const firstMonthTotal = principalPerMonth + firstMonthInterest;

      const lastMonthInterest = Math.round(principalPerMonth * monthlyRate);
      const lastMonthTotal = principalPerMonth + lastMonthInterest;

      // Tổng lãi cả kỳ = P * r * (n + 1) / 2
      const totalInterest = Math.round(rawAmount * monthlyRate * (n + 1) / 2);
      const totalRepay = rawAmount + totalInterest;

      return {
        annualRate,
        isFlat: false,
        firstMonthTotal,
        lastMonthTotal,
        principalPerMonth,
        totalInterest,
        totalRepay
      };
    }
  }, [rawAmount, termMonths, matchedRateConfig, interestMethod]);

  return (
    <Animated.View style={styles.stepContent}>
      {/* 1. Bảng biểu phí lãi suất ngân hàng MyPay */}
      <View style={styles.ratesSection}>
        <View style={styles.ratesHeader}>
          <View style={styles.ratesTitleGroup}>
            <Ionicons name="shield-checkmark" size={15} color="#10b981" />
            <Text style={styles.ratesTitle}>BIỂU PHÍ LÃI SUẤT THAM CHIẾU</Text>
          </View>
        </View>

        <Text style={styles.ratesSubtitle}>
          Lãi suất ưu đãi tự động áp dụng theo hạn mức vốn vay thực tế:
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.ratesScroll} contentContainerStyle={{ paddingRight: 12 }}>
          {ratesList.map((rate, index) => {
            const isSelected = matchedRateConfig && matchedRateConfig.tierName === rate.tierName;
            return (
              <View 
                key={index} 
                style={[
                  styles.rateBadge,
                  isSelected && styles.rateBadgeActive
                ]}
              >
                <Text style={[styles.rateBadgeName, isSelected && styles.rateBadgeNameActive]}>
                  {rate.tierName}
                </Text>
                <Text style={[styles.rateBadgeVal, isSelected && styles.rateBadgeValActive]}>
                  {rate.interestRate}% <Text style={[styles.rateUnit, isSelected && { color: '#a1a1aa' }]}>/năm</Text>
                </Text>
                {isSelected && (
                  <View style={styles.appliedTag}>
                    <Text style={styles.appliedTagText}>Áp dụng</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
      
      {/* 2. Nhập số tiền vay */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>SỐ TIỀN YÊU CẦU VAY (VND) *</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="VD: 50.000.000" 
          value={requestedAmount} 
          onChangeText={(text) => formatNumberInput(text, setRequestedAmount)} 
          keyboardType="numeric"
          placeholderTextColor={theme.colors.placeholder}
        />
        {rawAmount > 0 && (
          <Text style={styles.inputHelperText}>
            Bằng chữ: {formatCurrency(rawAmount)} Đồng
            {matchedRateConfig && (
              <Text style={{ color: '#10b981', fontWeight: '700' }}>
                {' '}• Lãi suất ưu đãi: {matchedRateConfig.interestRate}%/năm
              </Text>
            )}
          </Text>
        )}
      </View>

      {/* 3. Chọn kỳ hạn vay */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>KỲ HẠN VAY (THÁNG) *</Text>
        <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.7} onPress={() => setModalVisible(true)}>
          <Text style={[styles.inputText, !termMonths && { color: theme.colors.placeholder }]}>
            {termMonths ? `${termMonths} tháng` : 'Chọn thời gian trả nợ'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* 4. Chọn hình thức tính lãi & trả nợ */}
      <View style={styles.inputGroup}>
        <View style={styles.labelWithTag}>
          <Text style={styles.inputLabel}>HÌNH THỨC TÍNH LÃI & TRẢ NỢ *</Text>
        </View>

        <View style={styles.methodSelector}>
          {/* Option A: Dư nợ giảm dần */}
          <TouchableOpacity 
            style={[
              styles.methodCard,
              interestMethod === 'REDUCING_BALANCE' && styles.methodCardActive
            ]}
            onPress={() => setInterestMethod('REDUCING_BALANCE')}
            activeOpacity={0.85}
          >
            <View style={styles.methodCardHeader}>
              <View style={styles.methodTitleRow}>
                <Ionicons 
                  name={interestMethod === 'REDUCING_BALANCE' ? 'radio-button-on' : 'radio-button-off'} 
                  size={18} 
                  color={interestMethod === 'REDUCING_BALANCE' ? '#14151c' : theme.colors.textSecondary} 
                />
                <Text style={[styles.methodTitle, interestMethod === 'REDUCING_BALANCE' && styles.methodTitleActive]}>
                  Dư nợ giảm dần
                </Text>
              </View>
              <View style={styles.methodPill}>
                <Text style={styles.methodPillText}>Tiết kiệm lãi</Text>
              </View>
            </View>
            <Text style={styles.methodDesc}>
              Tiền lãi tính theo số nợ thực tế còn lại. Tháng đầu đóng cao nhất, các tháng sau giảm dần.
            </Text>
          </TouchableOpacity>

          {/* Option B: Lãi suất phẳng cố định */}
          <TouchableOpacity 
            style={[
              styles.methodCard,
              interestMethod === 'FLAT_RATE' && styles.methodCardActive
            ]}
            onPress={() => setInterestMethod('FLAT_RATE')}
            activeOpacity={0.85}
          >
            <View style={styles.methodCardHeader}>
              <View style={styles.methodTitleRow}>
                <Ionicons 
                  name={interestMethod === 'FLAT_RATE' ? 'radio-button-on' : 'radio-button-off'} 
                  size={18} 
                  color={interestMethod === 'FLAT_RATE' ? '#14151c' : theme.colors.textSecondary} 
                />
                <Text style={[styles.methodTitle, interestMethod === 'FLAT_RATE' && styles.methodTitleActive]}>
                  Lãi phẳng cố định
                </Text>
              </View>
              <View style={[styles.methodPill, { backgroundColor: '#dcfce7' }]}>
                <Text style={[styles.methodPillText, { color: '#16a34a' }]}>Cố định mỗi tháng</Text>
              </View>
            </View>
            <Text style={styles.methodDesc}>
              Tiền gốc và lãi chia đều. Hàng tháng trả một số tiền duy nhất không đổi, dễ nhớ và quản lý ngân sách.
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 5. Hộp dự toán trả góp trực tiếp (Live Simulation Box) */}
      {simulation && (
        <View style={styles.simulationCard}>
          <View style={styles.simHeader}>
            <View style={styles.simBadge}>
              <Ionicons name="calculator-outline" size={15} color="#14151c" />
              <Text style={styles.simBadgeText}>DỰ TOÁN TRẢ GÓP ƯỚC TÍNH</Text>
            </View>
            <Text style={styles.simRateInfo}>Lãi: {simulation.annualRate}%/năm</Text>
          </View>

          <View style={styles.simMainRow}>
            <Text style={styles.simMainLabel}>
              {simulation.isFlat ? 'Số tiền trả hàng tháng (Cố định):' : 'Số tiền trả tháng đầu tiên:'}
            </Text>
            <Text style={styles.simMainValue}>
              {simulation.isFlat 
                ? `${formatCurrency(simulation.monthlyPaymentFixed)} đ`
                : `${formatCurrency(simulation.firstMonthTotal)} đ`
              }
            </Text>
          </View>

          {!simulation.isFlat && (
            <View style={styles.simSubRow}>
              <Text style={styles.simSubDesc}>
                ➔ Tháng cuối chỉ còn: <Text style={{ fontWeight: '700', color: '#10b981' }}>{formatCurrency(simulation.lastMonthTotal)} đ</Text>
              </Text>
            </View>
          )}

          <View style={styles.simDivider} />

          <View style={styles.simStatsGrid}>
            <View style={styles.simStatCol}>
              <Text style={styles.simStatLabel}>Tiền gốc / tháng</Text>
              <Text style={styles.simStatVal}>{formatCurrency(simulation.principalPerMonth)} đ</Text>
            </View>
            <View style={styles.simStatCol}>
              <Text style={styles.simStatLabel}>Tổng tiền lãi ({termMonths}T)</Text>
              <Text style={[styles.simStatVal, { color: '#d97706' }]}>~{formatCurrency(simulation.totalInterest)} đ</Text>
            </View>
            <View style={styles.simStatCol}>
              <Text style={styles.simStatLabel}>Tổng tiền thanh toán</Text>
              <Text style={styles.simStatVal}>{formatCurrency(simulation.totalRepay)} đ</Text>
            </View>
          </View>

          <Text style={styles.simFootnote}>
            * Số liệu tính toán tham khảo. Lãi suất và lịch trả nợ chính thức sẽ căn cứ theo phê duyệt tín dụng của MyPay.
          </Text>
        </View>
      )}

      {/* 6. Mục đích vay */}
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>MỤC ĐÍCH VAY *</Text>
        <TextInput 
          style={styles.inputField} 
          placeholder="VD: Mua xe, sửa nhà, chi tiêu tiêu dùng..." 
          value={purpose} 
          onChangeText={setPurpose} 
          placeholderTextColor={theme.colors.placeholder}
        />
      </View>

      {/* 7. Nút tiếp tục */}
      <TouchableOpacity style={styles.submitBtn} onPress={handleNextStep} activeOpacity={0.85}>
        <Text style={styles.submitBtnText}>TIẾP TỤC</Text>
        <Ionicons name="arrow-forward" size={18} color="#000000" style={{ marginLeft: 8 }} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  stepContent: { flex: 1 },

  // Bảng lãi suất
  ratesSection: {
    backgroundColor: '#fafafa',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20
  },
  ratesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4
  },
  ratesTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  ratesTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#14151c',
    letterSpacing: 0.5
  },
  ratesSubtitle: {
    fontSize: 12,
    color: '#666666',
    marginBottom: 10
  },
  ratesScroll: {
    flexDirection: 'row'
  },
  rateBadge: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginRight: 8,
    minWidth: 100
  },
  rateBadgeActive: {
    backgroundColor: '#14151c',
    borderColor: '#d3fb52'
  },
  rateBadgeName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 2
  },
  rateBadgeNameActive: {
    color: '#d3fb52'
  },
  rateBadgeVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#14151c'
  },
  rateBadgeValActive: {
    color: '#ffffff'
  },
  rateUnit: {
    fontSize: 10.5,
    fontWeight: '500',
    color: '#888888'
  },
  appliedTag: {
    marginTop: 4,
    backgroundColor: '#d3fb52',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 9999,
    alignSelf: 'flex-start'
  },
  appliedTagText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#000000'
  },

  // Input groups
  inputGroup: { marginBottom: 22 },
  labelWithTag: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8
  },
  inputField: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 15,
    color: theme.colors.textPrimary,
    fontWeight: '600'
  },
  inputHelperText: {
    fontSize: 12,
    color: '#666666',
    marginTop: 6,
    paddingHorizontal: 4
  },
  dropdownBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 14
  },
  inputText: {
    fontSize: 15,
    color: theme.colors.textPrimary,
    fontWeight: '600'
  },

  // Phương thức tính lãi
  methodSelector: {
    gap: 10
  },
  methodCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#e5e5e5',
    borderRadius: 16,
    padding: 14,
    transition: 'all 0.2s ease'
  },
  methodCardActive: {
    borderColor: '#14151c',
    backgroundColor: '#fbfcf6'
  },
  methodCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  methodTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  methodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#666666'
  },
  methodTitleActive: {
    color: '#14151c'
  },
  methodPill: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999
  },
  methodPillText: {
    fontSize: 10.5,
    fontWeight: '650',
    color: '#475569'
  },
  methodDesc: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 17,
    paddingLeft: 26
  },

  // Hộp dự toán trả góp trực tiếp
  simulationCard: {
    backgroundColor: '#14151c',
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(211, 251, 82, 0.3)'
  },
  simHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  simBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#d3fb52',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9999
  },
  simBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#14151c',
    letterSpacing: 0.5
  },
  simRateInfo: {
    fontSize: 12,
    fontWeight: '700',
    color: '#d3fb52'
  },
  simMainRow: {
    marginBottom: 4
  },
  simMainLabel: {
    fontSize: 11.5,
    color: '#a1a1aa',
    marginBottom: 4,
    fontWeight: '500'
  },
  simMainValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.5
  },
  simSubRow: {
    marginTop: 2,
    marginBottom: 4
  },
  simSubDesc: {
    fontSize: 12.5,
    color: '#d4d4d8'
  },
  simDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 12
  },
  simStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  simStatCol: {
    flex: 1
  },
  simStatLabel: {
    fontSize: 10.5,
    color: '#a1a1aa',
    marginBottom: 2
  },
  simStatVal: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ffffff'
  },
  simFootnote: {
    fontSize: 10,
    color: '#71717a',
    lineHeight: 14,
    fontStyle: 'italic',
    marginTop: 4
  },

  // Submit button
  submitBtn: {
    flexDirection: 'row',
    backgroundColor: '#d3fb52',
    borderRadius: 8,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12
  },
  submitBtnText: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5
  }
});

export default LoanStep1;
