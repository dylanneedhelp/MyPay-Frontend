import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { theme } from '../configs/theme';

const CustomButton = ({ title, onPress, type = 'PRIMARY', isLoading = false }) => {
  return (
    <TouchableOpacity 
      style={[styles.container, styles[`container_${type}`]]} 
      onPress={onPress}
      disabled={isLoading}
    >
      {isLoading ? (
        <ActivityIndicator color={type === 'PRIMARY' ? theme.colors.surface : theme.colors.buttonBlue} />
      ) : (
        <Text style={[styles.text, styles[`text_${type}`]]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 15,
    marginVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  container_PRIMARY: {
    backgroundColor: theme.colors.buttonBlue,
  },
  container_TERTIARY: {
    backgroundColor: 'transparent',
    padding: 5,
  },
  text: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  text_PRIMARY: {
    color: theme.colors.surface,
  },
  text_TERTIARY: {
    color: theme.colors.buttonBlue,
  },
});

export default CustomButton;