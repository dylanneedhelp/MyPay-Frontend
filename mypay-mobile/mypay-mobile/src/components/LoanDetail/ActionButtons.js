import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { theme } from '../../configs/theme';

const ActionButtons = ({ actionLoading, handleAccept, handleReject }) => {
  return (
    <View style={styles.actionContainer}>
      <TouchableOpacity 
        style={[styles.btnPrimary, actionLoading && { opacity: 0.7 }]} 
        onPress={handleAccept}
        disabled={actionLoading}
        activeOpacity={0.85}
      >
        {actionLoading ? <ActivityIndicator color={theme.colors.primaryText} /> : <Text style={styles.btnPrimaryText}>KÝ HỢP ĐỒNG GIẢI NGÂN</Text>}
      </TouchableOpacity>

      <TouchableOpacity 
        style={[styles.btnGhost, actionLoading && { opacity: 0.7 }]} 
        onPress={handleReject}
        disabled={actionLoading}
        activeOpacity={0.85}
      >
        <Text style={styles.btnGhostText}>TỪ CHỐI KHOẢN VAY</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  actionContainer: { marginTop: 8, marginBottom: 24 },
  btnPrimary: {
    backgroundColor: theme.colors.primary, 
    borderRadius: 19, 
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  btnPrimaryText: { color: theme.colors.primaryText, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
  btnGhost: {
    backgroundColor: theme.colors.surface,
    borderRadius: 19,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: theme.colors.textPrimary,
  },
  btnGhostText: { color: theme.colors.textPrimary, fontSize: 15, fontWeight: '600', letterSpacing: 0.5 },
});

export default ActionButtons;
