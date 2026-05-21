import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontFamily, FontSize, Spacing } from '../theme/tokens';

const STATUS_CONFIG = {
  available: { label: 'Available', icon: 'checkmark-circle', color: '#16a34a', bg: '#dcfce7' },
  sold:      { label: 'Sold',      icon: 'close-circle',      color: '#dc2626', bg: '#fee2e2' },
  exchanged: { label: 'Exchanged', icon: 'swap-horizontal',   color: '#7c3aed', bg: '#ede9fe' },
  donated:   { label: 'Donated',   icon: 'heart',             color: '#db2777', bg: '#fce7f3' },
};

export default function StatusChip({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.available;
  return (
    <View style={[styles.chip, { backgroundColor: cfg.bg }]}>
      <Ionicons name={cfg.icon} size={12} color={cfg.color} />
      <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
});
