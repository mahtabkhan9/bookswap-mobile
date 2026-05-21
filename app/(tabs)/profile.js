import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenWrapper from '../../src/components/ScreenWrapper';
import api from '../../src/config/api';
import { useAuth } from '../../src/context/AuthContext';
import { Colors, FontFamily, FontSize, Radius } from '../../src/theme/tokens';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateUser } = useAuth();
  const insets = useSafeAreaInsets();

  const [editing,     setEditing]     = useState(false);
  const [saving,      setSaving]      = useState(false);
  const [balance,     setBalance]     = useState(null);
  const [focusField,  setFocusField]  = useState(null);

  const [name,        setName]        = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [city,        setCity]        = useState(user?.city || '');
  const [state,       setState]       = useState(user?.state || '');
  const [country,     setCountry]     = useState(user?.country || '');
  const [about,       setAbout]       = useState(user?.about || '');
  const [statusType,  setStatusType]  = useState(user?.statusType || 'Student');

  useEffect(() => { fetchBalance(); }, []);

  const fetchBalance = async () => {
    try {
      const res = await api.get('/api/payments/balance');
      setBalance(res.data);
    } catch (err) {
      console.warn('Balance:', err.message);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/api/auth/profile', { name, phoneNumber, city, state, country, about, statusType });
      await updateUser(res.data);
      setEditing(false);
      Alert.alert('Saved ✓', 'Your profile has been updated.');
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  const freeLeft = balance ? Math.max(0, 3 - (balance.freeListingsUsed || 0)) : 0;

  const FIELDS = [
    { key: 'name',   label: 'Full Name',    icon: 'user',    value: name,        setter: setName,        placeholder: 'Your name' },
    { key: 'phone',  label: 'Phone',        icon: 'phone',   value: phoneNumber, setter: setPhoneNumber, placeholder: '+91 ...', keyboardType: 'phone-pad' },
    { key: 'city',   label: 'City',         icon: 'map-pin', value: city,        setter: setCity,        placeholder: 'City' },
    { key: 'state',  label: 'State',        icon: 'map',     value: state,       setter: setState,       placeholder: 'State' },
    { key: 'country',label: 'Country',      icon: 'globe',   value: country,     setter: setCountry,     placeholder: 'India' },
  ];

  const avatarLetter = user?.name?.[0]?.toUpperCase() || '?';
  const hue = ((avatarLetter.charCodeAt(0) - 65) * 14) % 360;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Top Banner Background */}
      <View style={styles.topBanner} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 20 }]}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {/* Header Title */}
          <View style={styles.headerTitleRow}>
            <Text style={styles.pageTitle}>Profile</Text>
            {!editing && (
              <TouchableOpacity onPress={() => setEditing(true)} style={styles.editHeaderBtn} activeOpacity={0.7}>
                <Feather name="edit-2" size={16} color={Colors.primary} />
                <Text style={styles.editHeaderText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Avatar Section */}
          <View style={styles.avatarContainer}>
            <View style={styles.avatarRing}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, { backgroundColor: `hsl(${hue}, 60%, 88%)` }]}>
                  <Text style={[styles.avatarLetter, { color: `hsl(${hue}, 50%, 35%)` }]}>{avatarLetter}</Text>
                </View>
              )}
            </View>
            <Text style={styles.userName}>{user?.name}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <View style={[styles.roleBadge, statusType === 'Student' ? styles.roleBadgeStudent : styles.roleBadgePro]}>
              <Feather name={statusType === 'Student' ? 'book-open' : 'briefcase'} size={12} color={statusType === 'Student' ? Colors.primary : '#059669'} />
              <Text style={[styles.roleBadgeText, { color: statusType === 'Student' ? Colors.primary : '#059669' }]}>{statusType}</Text>
            </View>
          </View>

          {/* Premium Credits Card */}
          <View style={styles.creditsWrapper}>
            <TouchableOpacity style={styles.premiumCard} onPress={() => router.push('/credits')} activeOpacity={0.9}>
              <View style={styles.premiumCardBg} />
              <View style={styles.premiumCardContent}>
                <View>
                  <Text style={styles.premiumCardTitle}>BookSwap Plus</Text>
                  <Text style={styles.premiumCardSub}>Manage your listing credits</Text>
                </View>
                <Feather name="arrow-up-right" size={24} color="rgba(255,255,255,0.8)" />
              </View>
              
              <View style={styles.premiumStatsRow}>
                <View style={styles.premiumStatBox}>
                  <Text style={styles.premiumStatValue}>{balance?.credits ?? '—'}</Text>
                  <Text style={styles.premiumStatLabel}>Paid Credits</Text>
                </View>
                <View style={styles.premiumDivider} />
                <View style={styles.premiumStatBox}>
                  <Text style={styles.premiumStatValue}>{freeLeft}</Text>
                  <Text style={styles.premiumStatLabel}>Free Listings</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* Profile Details Section */}
          <View style={styles.detailsContainer}>
            <Text style={styles.sectionHeader}>Personal Information</Text>

            {/* Edit Mode Toggle */}
            {editing && (
              <View style={styles.toggleRow}>
                {['Student', 'Working Professional'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.toggleBtn, statusType === type && styles.toggleBtnActive]}
                    onPress={() => setStatusType(type)}
                    activeOpacity={0.75}
                  >
                    <Feather name={type === 'Student' ? 'book-open' : 'briefcase'} size={14} color={statusType === type ? Colors.primary : Colors.textMuted} />
                    <Text style={[styles.toggleBtnText, statusType === type && styles.toggleBtnTextActive]}>{type}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.cardBlock}>
              {FIELDS.map(({ key, label, icon, value, setter, placeholder, keyboardType }, index) => (
                <View key={key}>
                  <View style={styles.fieldRow}>
                    <View style={styles.iconBox}>
                      <Feather name={icon} size={16} color={Colors.primary} />
                    </View>
                    <View style={styles.fieldContent}>
                      <Text style={styles.fieldLabel}>{label}</Text>
                      {editing ? (
                        <TextInput
                          style={[styles.fieldInput, focusField === key && styles.fieldInputFocused]}
                          value={value}
                          onChangeText={setter}
                          placeholder={placeholder}
                          placeholderTextColor={Colors.textMuted}
                          keyboardType={keyboardType}
                          onFocus={() => setFocusField(key)}
                          onBlur={() => setFocusField(null)}
                        />
                      ) : (
                        <Text style={styles.fieldValue} numberOfLines={1}>{value || 'Not provided'}</Text>
                      )}
                    </View>
                  </View>
                  {index < FIELDS.length - 1 && <View style={styles.lineBreak} />}
                </View>
              ))}
            </View>

            <Text style={[styles.sectionHeader, { marginTop: 24 }]}>About Me</Text>
            <View style={[styles.cardBlock, { padding: 16 }]}>
              {editing ? (
                <TextInput
                  style={[styles.fieldTextarea, focusField === 'about' && styles.fieldInputFocused]}
                  value={about}
                  onChangeText={setAbout}
                  placeholder="Write a short bio about yourself and the books you like..."
                  placeholderTextColor={Colors.textMuted}
                  multiline
                  numberOfLines={4}
                  onFocus={() => setFocusField('about')}
                  onBlur={() => setFocusField(null)}
                  textAlignVertical="top"
                />
              ) : (
                <Text style={styles.aboutText}>{about || "You haven't written anything about yourself yet."}</Text>
              )}
            </View>

            {/* Action Buttons */}
            {editing && (
              <View style={styles.editActions}>
                <TouchableOpacity 
                  style={styles.cancelBtn} 
                  onPress={() => setEditing(false)}
                  disabled={saving}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleSave}
                  activeOpacity={0.85}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={Colors.white} />
                  ) : (
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Logout Section */}
          {!editing && (
            <View style={styles.logoutWrapper}>
              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.75}>
                <Feather name="log-out" size={18} color="#ef4444" />
                <Text style={styles.logoutText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  topBanner: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 220,
    backgroundColor: Colors.brand50,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  scroll: { paddingBottom: 120 },

  // Header Title
  headerTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  pageTitle: { fontFamily: FontFamily.extrabold, fontSize: 28, color: Colors.textPrimary, letterSpacing: -0.5 },
  editHeaderBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.white, paddingVertical: 8, paddingHorizontal: 16,
    borderRadius: Radius.full,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  editHeaderText: { fontFamily: FontFamily.bold, fontSize: 14, color: Colors.primary },

  // Avatar Section
  avatarContainer: { alignItems: 'center', marginBottom: 28 },
  avatarRing: {
    padding: 4,
    backgroundColor: Colors.white,
    borderRadius: 60,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 10, elevation: 5,
    marginBottom: 16,
  },
  avatar: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { fontFamily: FontFamily.extrabold, fontSize: 36 },
  userName: { fontFamily: FontFamily.extrabold, fontSize: 22, color: Colors.textPrimary, letterSpacing: -0.3 },
  userEmail: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.textMuted, marginTop: 4, marginBottom: 12 },
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 6, paddingHorizontal: 14, borderRadius: Radius.full,
  },
  roleBadgeStudent: { backgroundColor: '#dbeafe' },
  roleBadgePro: { backgroundColor: '#d1fae5' },
  roleBadgeText: { fontFamily: FontFamily.bold, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },

  // Premium Credits Card
  creditsWrapper: { paddingHorizontal: 20, marginBottom: 24 },
  premiumCard: {
    backgroundColor: '#0f172a', // Dark premium slate
    borderRadius: 24,
    overflow: 'hidden',
    padding: 24,
    shadowColor: '#0f172a', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2, shadowRadius: 15, elevation: 8,
  },
  premiumCardBg: {
    position: 'absolute', top: -50, right: -50, width: 150, height: 150,
    borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.05)',
  },
  premiumCardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  premiumCardTitle: { fontFamily: FontFamily.extrabold, fontSize: 20, color: Colors.white, letterSpacing: -0.5 },
  premiumCardSub: { fontFamily: FontFamily.medium, fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  premiumStatsRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 16 },
  premiumStatBox: { flex: 1, alignItems: 'center' },
  premiumStatValue: { fontFamily: FontFamily.extrabold, fontSize: 24, color: Colors.white },
  premiumStatLabel: { fontFamily: FontFamily.semibold, fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', marginTop: 4 },
  premiumDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.1)' },

  // Profile Details
  detailsContainer: { paddingHorizontal: 20 },
  sectionHeader: { fontFamily: FontFamily.extrabold, fontSize: 18, color: Colors.textPrimary, marginBottom: 16, paddingHorizontal: 4 },
  
  cardBlock: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 20, paddingVertical: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03, shadowRadius: 8, elevation: 1,
  },
  fieldRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 16 },
  iconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.brand50, alignItems: 'center', justifyContent: 'center',
  },
  fieldContent: { flex: 1 },
  fieldLabel: { fontFamily: FontFamily.semibold, fontSize: 12, color: Colors.textMuted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  fieldValue: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.textPrimary },
  lineBreak: { height: 1, backgroundColor: Colors.gray50, marginLeft: 56 }, // Aligned with text

  // Edit Mode Inputs
  fieldInput: {
    fontFamily: FontFamily.semibold, fontSize: 16, color: Colors.textPrimary,
    borderWidth: 1, borderColor: Colors.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 8, backgroundColor: Colors.white,
  },
  fieldInputFocused: { borderColor: Colors.primary, backgroundColor: Colors.brand50 },
  fieldTextarea: {
    fontFamily: FontFamily.medium, fontSize: 15, color: Colors.textPrimary,
    borderWidth: 1, borderColor: Colors.border, borderRadius: 12,
    padding: 16, backgroundColor: Colors.white, minHeight: 100,
  },
  aboutText: { fontFamily: FontFamily.regular, fontSize: 15, color: Colors.textSecondary, lineHeight: 24 },

  // Toggles
  toggleRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  toggleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border,
    paddingVertical: 14, borderRadius: 16,
  },
  toggleBtnActive: { backgroundColor: Colors.brand50, borderColor: Colors.primary },
  toggleBtnText: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.textMuted },
  toggleBtnTextActive: { color: Colors.primary },

  // Edit Actions
  editActions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  cancelBtn: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.gray50, borderRadius: 16, paddingVertical: 16,
  },
  cancelBtnText: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.textSecondary },
  saveBtn: {
    flex: 2, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 16,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  saveBtnText: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.white },
  btnDisabled: { opacity: 0.7 },

  // Logout
  logoutWrapper: { marginTop: 32, alignItems: 'center' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 24,
    borderRadius: Radius.full, backgroundColor: '#fef2f2',
    borderWidth: 1, borderColor: '#fecaca',
  },
  logoutText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#ef4444' },
});
