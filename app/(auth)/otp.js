import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import api from '../../src/config/api';
import { useAuth } from '../../src/context/AuthContext';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../../src/theme/tokens';

export default function OTPScreen() {
  const router   = useRouter();
  const { email }  = useLocalSearchParams();
  const insets   = useSafeAreaInsets();
  const { completeOnboarding, authenticate } = useAuth();

  const [otp,     setOtp]     = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  const handleVerify = async () => {
    if (otp.trim().length < 6) {
      Alert.alert('Invalid OTP', 'Please enter the 6-digit code sent to your email.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/api/auth/verify-otp', {
        email: email?.trim().toLowerCase(),
        otp: otp.trim(),
      });

      const { token, ...userData } = res.data;
      if (token) {
        await authenticate(token, userData);
        await completeOnboarding();
        router.replace('/(tabs)');
      } else {
        throw new Error('Verification failed. No token received.');
      }
    } catch (err) {
      Alert.alert('Verification Failed', err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

        {/* Back button */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} hitSlop={12}>
          <Feather name="arrow-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.container}>
          {/* Logo */}
          <Text style={styles.logoText}>
            <Text style={{ color: Colors.black }}>Book</Text>
            <Text style={{ color: Colors.primary }}>Swap</Text>
            <Text style={{ color: Colors.black }}>.</Text>
          </Text>

          {/* Mail Icon */}
          <View style={styles.iconCircle}>
            <Feather name="mail" size={36} color={Colors.primary} />
          </View>

          <Text style={styles.title}>Check your email</Text>
          <Text style={styles.subtitle}>
            We sent a 6-digit verification code to{'\n'}
            <Text style={styles.emailHighlight}>{email}</Text>
          </Text>

          {/* OTP Field */}
          <View style={styles.formCard}>
            <Text style={styles.label}>Verification Code</Text>
            <TextInput
              style={[styles.otpInput, focused && styles.otpInputFocused]}
              placeholder="000000"
              placeholderTextColor={Colors.gray300}
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              textAlign="center"
            />
            <Text style={styles.helper}>The code expires in 10 minutes</Text>

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleVerify}
              activeOpacity={0.85}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={Colors.white} />
                : <Text style={styles.btnText}>Verify Email</Text>
              }
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.goBackLink}
            onPress={() => router.back()}
            activeOpacity={0.75}
          >
            <Feather name="arrow-left" size={14} color={Colors.textMuted} />
            <Text style={styles.goBackText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  backBtn: {
    position: 'absolute',
    left: 20,
    top: 12,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.gray50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoText: {
    fontFamily: FontFamily.extrabold,
    fontSize: 32,
    letterSpacing: -1.5,
    marginBottom: 28,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.brand50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  title: {
    fontFamily: FontFamily.extrabold,
    fontSize: FontSize['2xl'],
    color: Colors.textPrimary,
    letterSpacing: -0.4,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 28,
  },
  emailHighlight: {
    fontFamily: FontFamily.bold,
    color: Colors.primary,
  },
  formCard: {
    alignSelf: 'stretch',
    backgroundColor: Colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 24,
    marginBottom: 20,
  },
  label: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  otpInput: {
    backgroundColor: Colors.gray50,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingVertical: 18,
    fontFamily: FontFamily.bold,
    fontSize: 32,
    color: Colors.textPrimary,
    letterSpacing: 14,
    marginBottom: 8,
  },
  otpInputFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.brand50,
  },
  helper: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 20,
  },
  btnPrimary: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.7 },
  btnText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  goBackLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  goBackText: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
});
