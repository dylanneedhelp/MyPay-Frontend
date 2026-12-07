import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import CustomButton from '../components/CustomButton';
import { theme } from '../configs/theme';

const MaintenanceScreen = ({ navigation }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Đang bảo trì</Text>
    <Text style={styles.subtitle}>Tính năng này hiện đang được nâng cấp.</Text>
    <View style={{ width: 200, marginTop: 20 }}>
      <CustomButton title="Quay lại" onPress={() => navigation.goBack()} type="PRIMARY" />
    </View>
  </View>
);

const styles = StyleSheet.create({ 
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: theme.colors.background
  }, 
  title: { 
    fontSize: 24, 
    fontWeight: 'bold',
    color: theme.colors.textPrimary
  },
  subtitle: {
    color: theme.colors.textSecondary,
    marginTop: 8
  }
});

export default MaintenanceScreen;