import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

export const MenuOption = ({ icon, title, subtitle, onPress, isDanger = false }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.8}>
    <View style={[styles.menuIconBox, isDanger && styles.dangerIconBox]}>
      <Ionicons name={icon} size={20} color={isDanger ? '#e83b47' : theme.colors.textPrimary} />
    </View>
    <View style={styles.menuTextGroup}>
      <Text style={[styles.menuTitle, isDanger && { color: '#e83b47' }]}>{title}</Text>
      {subtitle ? <Text style={styles.menuSub}>{subtitle}</Text> : null}
    </View>
    <Ionicons name="chevron-forward" size={18} color={theme.colors.placeholder} />
  </TouchableOpacity>
);

export const MenuSection = ({ title, children }) => (
  <View style={styles.sectionBlock}>
    {title && <Text style={styles.sectionHeading}>{title}</Text>}
    <View style={styles.cardGroup}>
      {children}
    </View>
  </View>
);

const styles = StyleSheet.create({
  sectionBlock: {
    marginBottom: 20,
  },
  sectionHeading: { 
    fontSize: 12, 
    fontWeight: '600', 
    color: theme.colors.textSecondary, 
    marginLeft: 16, 
    marginBottom: 8, 
    letterSpacing: 1,
    textTransform: 'uppercase' 
  },
  cardGroup: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 2,
  },
  menuItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 16, 
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.background,
  },
  menuIconBox: { 
    width: 38, 
    height: 38, 
    borderRadius: 14, 
    backgroundColor: theme.colors.background, 
    borderWidth: 1,
    borderColor: theme.colors.border,
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  dangerIconBox: {
    backgroundColor: '#fdf2f2',
    borderColor: '#fcdada',
  },
  menuTextGroup: { 
    flex: 1, 
    marginLeft: 14 
  },
  menuTitle: { 
    fontSize: 15, 
    fontWeight: '600', 
    color: theme.colors.textPrimary 
  },
  menuSub: { 
    fontSize: 12, 
    color: theme.colors.textSecondary, 
    marginTop: 2 
  }
});
