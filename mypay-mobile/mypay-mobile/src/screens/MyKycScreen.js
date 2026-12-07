import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axiosClient from '../api/axiosClient';
import { theme } from '../configs/theme';
import MyKycForm, { SkeletonKyc } from '../components/MyKyc/MyKycForm';

const MyKycScreen = ({ navigation }) => {
  const [kycData, setKycData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKyc = async () => {
      try {
        const res = await axiosClient.get('/customers/kyc');
        if (res.code === 1000) setKycData(res.data);
      } catch (err) {
        console.log(err);
      } finally {
        setTimeout(() => setLoading(false), 400); 
      }
    };
    
    const unsubscribe = navigation.addListener('focus', () => {
      setLoading(true);
      fetchKyc();
    });
    return unsubscribe;
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hồ sơ định danh</Text>
        <View style={{ width: 38 }} /> 
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <SkeletonKyc />
        ) : (
          <MyKycForm navigation={navigation} kycData={kycData} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, backgroundColor: theme.colors.background, marginBottom: 8 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.placeholder, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, letterSpacing: -0.4 },
  content: { paddingHorizontal: 20, paddingBottom: 48 },
});

export default MyKycScreen;