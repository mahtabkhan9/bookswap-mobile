import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Colors, FontFamily } from '../theme/tokens';
import { fs } from '../utils/responsive';

export default function Logo({ size = 36, style }) {
  return (
    <Text style={[styles.logoText, { fontSize: fs(size), lineHeight: fs(size) * 1.2 }, style]}>
      <Text style={styles.book}>Book</Text>
      <Text style={styles.swap}>Swap</Text>
      <Text style={styles.dot}>.</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  logoText: {
    fontFamily: FontFamily.extrabold,
    letterSpacing: -0.5,
  },
  book: {
    color: '#0f172a', // Very dark slate/black
  },
  swap: {
    color: Colors.primary, // Blue
  },
  dot: {
    color: '#0f172a',
  },
});
