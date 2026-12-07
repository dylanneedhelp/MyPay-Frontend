import React from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { theme } from '../configs/theme';

const CustomInput = ({ placeholder, value, onChangeText, secureTextEntry, label }) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!!secureTextEntry}
        placeholderTextColor={theme.colors.placeholder}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: theme.colors.textPrimary,
    marginBottom: 5,
    fontWeight: '600',
  },
  input: {
    backgroundColor: theme.colors.inputBackground,
    width: '100%',
    borderColor: theme.colors.inputBorder,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
  },
});

export default CustomInput;