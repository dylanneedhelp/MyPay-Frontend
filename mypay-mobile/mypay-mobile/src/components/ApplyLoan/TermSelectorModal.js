import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

const TermSelectorModal = ({
  renderModal,
  setModalVisible,
  overlayOpacity,
  sheetTranslateY,
  ALLOWED_TERMS,
  termMonths,
  setTermMonths,
}) => {
  return (
    <Modal
      visible={renderModal}
      transparent={true}
      animationType="none"
      onRequestClose={() => setModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.modalOverlay, { opacity: overlayOpacity }]}>
          <TouchableOpacity style={styles.modalDismissArea} onPress={() => setModalVisible(false)} activeOpacity={1} />
        </Animated.View>

        <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: sheetTranslateY }] }]}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Chọn kỳ hạn vay</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
            {ALLOWED_TERMS.map((term) => (
              <TouchableOpacity 
                key={term} 
                style={styles.sheetItem}
                onPress={() => {
                  setTermMonths(term);
                  setModalVisible(false);
                }}
              >
                <Text style={[styles.sheetItemText, termMonths === term && styles.sheetItemTextActive]}>
                  {term} tháng
                </Text>
                {termMonths === term && <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: { flex: 1, justifyContent: 'flex-end' },
  modalOverlay: { backgroundColor: 'rgba(0,0,0,0.4)' },
  modalDismissArea: { flex: 1 },
  bottomSheet: { backgroundColor: theme.colors.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 0, maxHeight: '70%', elevation: 10 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' },
  sheetItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.background },
  sheetItemText: { fontSize: 16, color: theme.colors.textSecondary, fontWeight: '500' },
  sheetItemTextActive: { color: theme.colors.textPrimary, fontWeight: '700' },
});

export default TermSelectorModal;
