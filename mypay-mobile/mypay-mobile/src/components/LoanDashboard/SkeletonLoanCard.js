import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

const SkeletonLoanCard = () => {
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
    <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
      <View style={styles.cardHeader}>
        <View style={styles.skeletonAmount} />
        <View style={styles.skeletonBadge} />
      </View>
      <View style={styles.skeletonText} />
      <View style={[styles.skeletonText, { width: '50%' }]} />
      <View style={styles.bottomRow}>
        <View style={styles.skeletonDate} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface, 
    borderRadius: 20, 
    padding: 20, 
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.03, 
    shadowRadius: 10, 
    elevation: 2,
  },
  cardHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start', 
    marginBottom: 16,
  },
  bottomRow: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.background, 
  },
  skeletonAmount: {
    width: '50%',
    height: 24,
    backgroundColor: theme.colors.border,
    borderRadius: 6,
  },
  skeletonBadge: {
    width: 70,
    height: 20,
    backgroundColor: theme.colors.border,
    borderRadius: 6,
  },
  skeletonText: {
    width: '70%',
    height: 14,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    marginBottom: 10,
  },
  skeletonDate: {
    width: 100,
    height: 12,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
  }
});

export default SkeletonLoanCard;
