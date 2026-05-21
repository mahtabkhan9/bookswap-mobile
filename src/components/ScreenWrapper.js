import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../theme/tokens';

export default function ScreenWrapper({ children, style, withBottom = false }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[
      styles.container,
      style,
      { paddingTop: insets.top },
      withBottom && { paddingBottom: Math.max(insets.bottom, 16) }
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
