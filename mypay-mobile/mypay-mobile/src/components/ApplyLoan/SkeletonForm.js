import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { theme } from '../../configs/theme';

const SkeletonForm = () => {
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
      <View style={[styles.skeletonBlock, { height: 80, borderRadius: 16, marginBottom: 24 }]} />
      {Array.from({ length: 5 }).map((_, i) => (
        <View key={i}>
          <View style={[styles.skeletonBlock, { width: 150, height: 12, marginBottom: 8 }]} />
          <View style={[styles.skeletonBlock, { height: 50, borderRadius: 8, marginBottom: 24 }]} />
        </View>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: { 
    backgroundColor: theme.colors.surface, borderRadius: 40, padding: 28, 
    borderWidth: 1, borderColor: theme.colors.border, 
    shadowColor: theme.colors.shadow, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.04, shadowRadius: 24, elevation: 3 
  },
  skeletonBlock: { backgroundColor: theme.colors.border, borderRadius: 8 }
});

export default SkeletonForm;
