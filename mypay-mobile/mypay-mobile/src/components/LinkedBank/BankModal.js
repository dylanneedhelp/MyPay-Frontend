import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Modal, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';
import { BankLogo } from './BankLogo';

export const BankModal = ({ 
  visible, 
  onClose, 
  overlayOpacity, 
  sheetTranslateY, 
  searchBankQuery, 
  setSearchBankQuery, 
  filteredBanks, 
  bankCode, 
  onSelectBank 
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.modalOverlay, { opacity: overlayOpacity }]}>
          <TouchableOpacity style={styles.modalDismissArea} onPress={onClose} activeOpacity={1} />
        </Animated.View>

        <Animated.View style={[styles.bottomSheet, { transform: [{ translateY: sheetTranslateY }] }]}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Chọn Ngân Hàng</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeModalBtn}>
              <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Khung tìm kiếm */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={theme.colors.textSecondary} style={styles.searchIcon} />
            <TextInput 
              style={styles.searchInput}
              placeholder="Tìm mã hoặc tên ngân hàng..."
              placeholderTextColor={theme.colors.placeholder}
              value={searchBankQuery}
              onChangeText={setSearchBankQuery}
            />
          </View>

          <FlatList 
            data={filteredBanks}
            keyExtractor={(item) => item.code}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.sheetItem}
                activeOpacity={0.7}
                onPress={() => onSelectBank(item.code)}
              >
                <View style={styles.sheetItemLeft}>
                  <View style={styles.sheetIconBox}>
                    <BankLogo bankCode={item.code} size={28} />
                  </View>
                  <View style={styles.sheetItemTextGroup}>
                    <Text style={[styles.sheetItemCode, bankCode === item.code && styles.sheetItemCodeActive]}>
                      {item.code}
                    </Text>
                    <Text style={styles.sheetItemName} numberOfLines={1}>{item.name}</Text>
                  </View>
                </View>
                {bankCode === item.code && <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />}
              </TouchableOpacity>
            )}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: { flex: 1, justifyContent: 'flex-end' },
  modalOverlay: { backgroundColor: 'rgba(0,0,0,0.4)' },
  modalDismissArea: { flex: 1 },
  bottomSheet: { 
    backgroundColor: theme.colors.surface, 
    borderTopLeftRadius: 32, 
    borderTopRightRadius: 32, 
    padding: 24, 
    paddingBottom: 0, 
    maxHeight: '80%', 
    elevation: 10 
  },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, letterSpacing: -0.3 },
  closeModalBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' },
  
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 16,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500' },

  sheetItem: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 14, 
    borderBottomWidth: 1, 
    borderBottomColor: theme.colors.background 
  },
  sheetItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sheetIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sheetItemTextGroup: {
    flex: 1,
    paddingRight: 16,
  },
  sheetItemCode: { fontSize: 15, color: theme.colors.textPrimary, fontWeight: '600', marginBottom: 2 },
  sheetItemCodeActive: { color: theme.colors.primary, fontWeight: '700' },
  sheetItemName: { fontSize: 12, color: theme.colors.textSecondary, fontWeight: '500' },
});
