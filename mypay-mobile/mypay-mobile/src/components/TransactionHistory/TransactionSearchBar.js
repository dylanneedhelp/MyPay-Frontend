import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

export const TransactionSearchBar = ({ searchQuery, handleSearchChange, clearSearch }) => {
  return (
    <View style={styles.searchContainer}>
      <Ionicons name="search" size={20} color={theme.colors.textSecondary} style={styles.searchIcon} />
      <TextInput 
        style={styles.searchInput}
        placeholder="Tìm theo nội dung, thời gian..."
        placeholderTextColor={theme.colors.placeholder}
        value={searchQuery}
        onChangeText={handleSearchChange}
      />
      {searchQuery.length > 0 && (
        <TouchableOpacity onPress={clearSearch} style={styles.clearBtn} activeOpacity={0.7}>
          <Ionicons name="close-circle" size={18} color={theme.colors.placeholder} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    height: 48,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: theme.colors.textPrimary, fontWeight: '500' },
  clearBtn: { padding: 4 },
});
