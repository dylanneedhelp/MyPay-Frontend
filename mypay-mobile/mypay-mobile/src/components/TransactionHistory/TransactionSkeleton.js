import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

export const TransactionSkeleton = () => {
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
      <View style={styles.topRow}>
        <View style={styles.skeletonTitle} />
        <View style={styles.skeletonBadge} />
      </View>
      <View style={styles.middleRow}>
        <View style={styles.skeletonAmount} />
        <View style={styles.skeletonText} />
        <View style={[styles.skeletonText, { width: '40%' }]} />
      </View>
      <View style={styles.bottomRow}>
        <View style={styles.skeletonDate} />
        <View style={styles.skeletonId} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface, 
    padding: 16, 
    borderRadius: 20, 
    marginBottom: 12, 
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.shadow, 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03, 
    shadowRadius: 10, 
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12, 
  },
  middleRow: {
    marginBottom: 12, 
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12, 
    borderTopWidth: 1,
    borderTopColor: theme.colors.background, 
  },
  skeletonTitle: {
    width: '60%',
    height: 16,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
  },
  skeletonBadge: {
    width: 50,
    height: 18,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
  },
  skeletonAmount: {
    width: '45%',
    height: 28, 
    backgroundColor: theme.colors.border,
    borderRadius: 6,
    marginBottom: 10,
  },
  skeletonText: {
    width: '60%',
    height: 10,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
    marginBottom: 6,
  },
  skeletonDate: {
    width: 90,
    height: 10,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
  },
  skeletonId: {
    width: 70,
    height: 10,
    backgroundColor: theme.colors.border,
    borderRadius: 4,
  }
});
