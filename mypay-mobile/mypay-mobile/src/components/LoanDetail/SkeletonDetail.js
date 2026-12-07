import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

const SkeletonDetail = () => {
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
    <Animated.View style={{ opacity: fadeAnim, padding: 20 }}>
      {/* Skeleton Thẻ yêu cầu */}
      <View style={styles.card}>
        <View style={[styles.skeletonBlock, { width: 100, height: 12, marginBottom: 12 }]} />
        <View style={[styles.skeletonBlock, { width: '70%', height: 36, marginBottom: 16 }]} />
        <View style={[styles.skeletonBlock, { width: 80, height: 24, borderRadius: 6, marginBottom: 24 }]} />
        <View style={styles.divider} />
        <View style={[styles.skeletonBlock, { width: '100%', height: 16, marginBottom: 12 }]} />
        <View style={[styles.skeletonBlock, { width: '100%', height: 16, marginBottom: 12 }]} />
      </View>

      {/* Skeleton Thẻ Phê duyệt */}
      <View style={styles.card}>
        <View style={[styles.skeletonBlock, { width: 120, height: 12, marginBottom: 12 }]} />
        <View style={[styles.skeletonBlock, { width: '80%', height: 36, marginBottom: 24 }]} />
        <View style={[styles.skeletonBlock, { width: '100%', height: 16, marginBottom: 12 }]} />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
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
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 16,
  },
  skeletonBlock: { backgroundColor: theme.colors.border, borderRadius: 4 }
});

export default SkeletonDetail;
