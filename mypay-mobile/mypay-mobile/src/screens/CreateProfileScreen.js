import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar, Dimensions, KeyboardAvoidingView, ScrollView, Platform, Image } from 'react-native';
import LogoMyPay from '../../assets/LOGOMYPAY.jpg';
import { theme } from '../configs/theme';
import CreateProfileForm from '../components/CreateProfile/CreateProfileForm';

const { height } = Dimensions.get('window');

const CreateProfileScreen = ({ navigation, route }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      <View style={styles.ambientBackground}>
        <View style={styles.glowSphere1} />
        <View style={styles.glowSphere2} />
        <View style={styles.ghostTextLayer}>
          <Text style={styles.ghostText}>INITIALIZE</Text>
          <Text style={styles.ghostText}>USER</Text>
          <Text style={styles.ghostText}>IDENTITY</Text>
        </View>
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardAvoid} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollGrow} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.container}>
            
            {/* BRAND LOGO MARK */}
            <View style={styles.brandHeader}>
              <View style={styles.logoIcon}>
                <Image source={LogoMyPay} style={styles.logoImage} />
              </View>
              <Text style={styles.brandWordmark}>mypay</Text>
            </View>

            <CreateProfileForm navigation={navigation} defaultName={route?.params?.defaultName} />
            
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  keyboardAvoid: { flex: 1 },
  scrollGrow: { flexGrow: 1, justifyContent: 'center', paddingVertical: 40 },
  
  ambientBackground: { ...StyleSheet.absoluteFillObject, overflow: 'hidden', backgroundColor: theme.colors.background },
  glowSphere1: { position: 'absolute', top: -100, right: -100, width: 300, height: 300, borderRadius: 150, backgroundColor: theme.colors.black, opacity: 0.15 },
  glowSphere2: { position: 'absolute', bottom: height * 0.2, left: -150, width: 400, height: 400, borderRadius: 200, backgroundColor: theme.colors.black, opacity: 0.08 },
  ghostTextLayer: { position: 'absolute', top: height * 0.15, left: -20, transform: [{ rotate: '-5deg' }] },
  ghostText: { fontSize: 84, fontWeight: '700', color: theme.colors.textPrimary, opacity: 0.04, letterSpacing: -2, lineHeight: 80 },

  container: { paddingHorizontal: 20 },
  brandHeader: { alignItems: 'center', marginBottom: 32 },
  logoIcon: { width: 64, height: 64, borderRadius: 19, backgroundColor: theme.colors.surface, justifyContent: 'center', alignItems: 'center', marginBottom: 16, shadowColor: theme.colors.shadow, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8, overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border },
  logoImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  brandWordmark: { fontSize: 28, fontWeight: '700', color: theme.colors.textPrimary, letterSpacing: -1 },
});

export default CreateProfileScreen;