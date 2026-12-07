import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const TransactionResultCard = ({
  fadeAnim,
  scaleAnim,
  rotateAnim,
  bgColor,
  iconColor,
  iconName,
  title,
  amount,
  isSuccess,
  isPending,
  formatCurrency,
  message,
  time,
  details
}) => {
  const rotateY = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'] 
  });

  return (
    <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
      
      {/* ICON TRẠNG THÁI (CÓ ANIMATION) */}
      <Animated.View style={[styles.iconWrapper, { backgroundColor: bgColor, transform: [{ rotateY }] }]}>
        <View style={[styles.iconCircle, { backgroundColor: iconColor }]}>
          <Ionicons name={iconName} size={isPending ? 32 : 40} color={theme.colors.surface} />
        </View>
      </Animated.View>

      {/* TIÊU ĐỀ & SỐ TIỀN */}
      <Text style={styles.titleText}>{title}</Text>
      <Text style={[styles.amountText, { color: isSuccess ? theme.colors.textPrimary : (isPending ? '#ec660d' : '#e83b47') }]}>
        {isSuccess || isPending ? '' : '-'}{formatCurrency(amount)} VND
      </Text>
      {message ? <Text style={styles.messageText}>{message}</Text> : null}

      <View style={styles.divider} />

      {/* CHI TIẾT GIAO DỊCH */}
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Thời gian</Text>
          <Text style={styles.detailValue}>{time}</Text>
        </View>
        
        {details.map((item, index) => (
          <View key={index} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{item.label}</Text>
            <Text style={[styles.detailValue, { flex: 1, textAlign: 'right', marginLeft: 16 }]} numberOfLines={2}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>

    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 32,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
    elevation: 4,
  },
  iconWrapper: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  titleText: { fontSize: 22, fontWeight: '800', color: theme.colors.textPrimary, letterSpacing: -0.5, marginBottom: 8, textAlign: 'center' },
  amountText: { fontSize: 32, fontWeight: '900', letterSpacing: -1, marginBottom: 8, textAlign: 'center' },
  messageText: { fontSize: 14, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  divider: { width: '100%', height: 1, backgroundColor: theme.colors.border, borderStyle: 'dashed', marginVertical: 24 },
  detailsContainer: { width: '100%' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  detailLabel: { fontSize: 14, color: theme.colors.textSecondary, fontWeight: '500' },
  detailValue: { fontSize: 14, color: theme.colors.textPrimary, fontWeight: '600' }
});

export default TransactionResultCard;
