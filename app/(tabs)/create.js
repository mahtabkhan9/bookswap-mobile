import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, ActivityIndicator, Image,
  KeyboardAvoidingView, Platform, useWindowDimensions,
  StatusBar
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import ScreenWrapper from '../../src/components/ScreenWrapper';
import api from '../../src/config/api';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../../src/theme/tokens';

const CATEGORIES = [
  'Engineering', 'Medical', 'Computer Science', 'Arts & Humanities',
  'Commerce', 'Law', 'Science', 'Mathematics', 'History', 'Languages',
  'Fiction', 'Entrance Exams', 'Self Help', 'Comics', 'Biographies', 'Others',
];
const CONDITIONS = ['New', 'Like New', 'Good', 'Acceptable'];

// ─── Cover Image Picker Panel ─────────────────────────────────────────────────
function CoverPanel({ onImageUploaded, scanning, setScanning }) {
  const [localUri, setLocalUri] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, quality: 0.85,
    });
    if (result.canceled) return;
    const uri = result.assets[0].uri;
    setLocalUri(uri);
    
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', { uri, type: 'image/jpeg', name: 'gallery_cover.jpg' });
      const res = await api.post('/api/books/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onImageUploaded({ imageUrl: res.data.imageUrl });
    } catch (err) {
      console.warn('Image upload error:', err.message);
    } finally {
      setUploading(false);
    }
  };

  const extractFromSelected = async () => {
    if (!localUri) return;
    setScanning(true);
    try {
      const formData = new FormData();
      formData.append('image', { uri: localUri, type: 'image/jpeg', name: 'cover.jpg' });
      const res = await api.post('/api/books/analyze-cover', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onImageUploaded(res.data);
      Alert.alert('AI Success ✨', 'Book details extracted successfully.');
    } catch (err) {
      Alert.alert('Scan Failed', err.message);
    } finally {
      setScanning(false);
    }
  };

  const scanWithCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera access is required.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.85 });
    if (result.canceled) return;
    const uri = result.assets[0].uri;
    setLocalUri(uri);
    setScanning(true);
    try {
      const formData = new FormData();
      formData.append('image', { uri, type: 'image/jpeg', name: 'cover.jpg' });
      const res = await api.post('/api/books/analyze-cover', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onImageUploaded(res.data);
      Alert.alert('Scan Complete ✨', 'Details extracted from camera capture.');
    } catch (err) {
      Alert.alert('Scan Failed', err.message);
    } finally {
      setScanning(false);
    }
  };

  if (localUri) {
    return (
      <View style={cp.previewWrap}>
        <Image source={{ uri: localUri }} style={cp.previewImg} resizeMode="cover" />
        <View style={cp.previewOverlay}>
          {(uploading || scanning) ? (
            <View style={cp.scanningBox}>
              <ActivityIndicator color={Colors.white} size="large" />
              <Text style={cp.scanningText}>{uploading ? 'Uploading...' : 'AI Analysing…'}</Text>
            </View>
          ) : (
            <View style={cp.previewActions}>
              <TouchableOpacity style={cp.actionBtnPrimary} onPress={extractFromSelected} activeOpacity={0.9}>
                <Feather name="cpu" size={16} color={Colors.white} />
                <Text style={cp.actionBtnText}>Auto-Fill Details</Text>
              </TouchableOpacity>
              <TouchableOpacity style={cp.actionBtnSecondary} onPress={() => setLocalUri(null)} activeOpacity={0.9}>
                <Feather name="trash-2" size={16} color={Colors.white} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={cp.entryRow}>
      <TouchableOpacity style={cp.entryCard} onPress={pickFromGallery} activeOpacity={0.8}>
        <View style={[cp.entryIcon, { backgroundColor: '#eff6ff' }]}>
          <Feather name="image" size={24} color="#3b82f6" />
        </View>
        <Text style={cp.entryTitle}>Upload Photo</Text>
        <Text style={cp.entrySub}>From gallery</Text>
      </TouchableOpacity>

      <TouchableOpacity style={cp.entryCard} onPress={scanWithCamera} activeOpacity={0.8} disabled={scanning}>
        <View style={[cp.entryIcon, { backgroundColor: '#f0fdf4' }]}>
          {scanning ? <ActivityIndicator color="#16a34a" /> : <Feather name="camera" size={24} color="#16a34a" />}
        </View>
        <Text style={cp.entryTitle}>Scan Cover</Text>
        <Text style={cp.entrySub}>Instant AI entry</Text>
      </TouchableOpacity>
    </View>
  );
}

const cp = StyleSheet.create({
  entryRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  entryCard: {
    flex: 1, alignItems: 'center', backgroundColor: Colors.white,
    borderWidth: 1, borderColor: Colors.border, borderRadius: 24,
    paddingVertical: 24, paddingHorizontal: 12, gap: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  entryIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  entryTitle: { fontFamily: FontFamily.extrabold, fontSize: 15, color: Colors.textPrimary },
  entrySub: { fontFamily: FontFamily.medium, fontSize: 12, color: Colors.textMuted },
  
  previewWrap: { borderRadius: 24, overflow: 'hidden', marginBottom: 24, height: 220, backgroundColor: Colors.black },
  previewImg: { width: '100%', height: '100%', opacity: 0.8 },
  previewOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center' },
  scanningBox: { alignItems: 'center', gap: 12 },
  scanningText: { fontFamily: FontFamily.bold, fontSize: 15, color: Colors.white, letterSpacing: 1 },
  previewActions: { flexDirection: 'row', gap: 12, position: 'absolute', bottom: 20 },
  actionBtnPrimary: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 24, backgroundColor: Colors.primary, borderRadius: Radius.full },
  actionBtnSecondary: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)' },
  actionBtnText: { fontFamily: FontFamily.extrabold, fontSize: 14, color: Colors.white },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CreateListingScreen() {
  const { width } = useWindowDimensions();
  const px = 24;

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const [price, setPrice] = useState('');
  const [city, setCity] = useState('');
  const [images, setImages] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [focusField, setFocusField] = useState(null);

  const isFocused = (field) => focusField === field;

  const handleCoverResult = (data) => {
    const extracted = data.extractedData || {};
    if (extracted.title) setTitle(extracted.title);
    if (extracted.author) setAuthor(extracted.author);
    if (extracted.description) setDescription(extracted.description);
    if (extracted.category) setCategory(extracted.category);
    if (data.imageUrl) setImages(prev => [data.imageUrl, ...prev.slice(0, 2)]);
  };

  const handleSubmit = async () => {
    if (!title || !author || !description || !category || !condition || !price) {
      Alert.alert('Missing Fields', 'Please complete all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/books', {
        title: title.trim(), author: author.trim(), description: description.trim(),
        category, condition, price: Number(price), images, location: { city: city.trim() },
      });
      Alert.alert('Listed! 🎉', 'Your book is now live.', [{
        text: 'Awesome', onPress: () => {
          setTitle(''); setAuthor(''); setDescription(''); setCategory('');
          setCondition(''); setPrice(''); setCity(''); setImages([]);
        }
      }]);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenWrapper>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: px }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          
          <View style={styles.headerArea}>
            <Text style={styles.pageTitle}>Post a Book</Text>
            <Text style={styles.pageSubtitle}>Fill the details or use AI cover scan</Text>
          </View>

          <CoverPanel onImageUploaded={handleCoverResult} scanning={scanning} setScanning={setScanning} />

          {/* Form Fields */}
          <View style={styles.formCard}>
            
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Book Title *</Text>
              <View style={[styles.inputWrapper, isFocused('title') && styles.inputWrapperFocused]}>
                <TextInput style={styles.input} placeholder="e.g. The Alchemist" placeholderTextColor={Colors.gray400} value={title} onChangeText={setTitle} onFocus={() => setFocusField('title')} onBlur={() => setFocusField(null)} />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Author *</Text>
              <View style={[styles.inputWrapper, isFocused('author') && styles.inputWrapperFocused]}>
                <TextInput style={styles.input} placeholder="e.g. Paulo Coelho" placeholderTextColor={Colors.gray400} value={author} onChangeText={setAuthor} onFocus={() => setFocusField('author')} onBlur={() => setFocusField(null)} />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Description *</Text>
              <View style={[styles.inputWrapper, isFocused('desc') && styles.inputWrapperFocused, { height: 120, paddingVertical: 12 }]}>
                <TextInput style={styles.textArea} placeholder="What condition is it in? Any highlights?" placeholderTextColor={Colors.gray400} value={description} onChangeText={setDescription} multiline onFocus={() => setFocusField('desc')} onBlur={() => setFocusField(null)} textAlignVertical="top" />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Category *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 5 }}>
                {CATEGORIES.map(cat => (
                  <TouchableOpacity key={cat} style={[styles.pill, category === cat && styles.pillActive]} onPress={() => setCategory(cat)} activeOpacity={0.8}>
                    <Text style={[styles.pillText, category === cat && styles.pillTextActive]}>{cat}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Condition *</Text>
              <View style={styles.pillRow}>
                {CONDITIONS.map(cond => (
                  <TouchableOpacity key={cond} style={[styles.pill, condition === cond && styles.pillActiveDark]} onPress={() => setCondition(cond)} activeOpacity={0.8}>
                    <Text style={[styles.pillText, condition === cond && styles.pillTextActive]}>{cond}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.splitRow}>
              <View style={[styles.fieldGroup, { flex: 1, paddingRight: 10 }]}>
                <Text style={styles.label}>Price (₹) *</Text>
                <View style={[styles.inputWrapper, isFocused('price') && styles.inputWrapperFocused]}>
                  <TextInput style={styles.input} placeholder="0" placeholderTextColor={Colors.gray400} keyboardType="number-pad" value={price} onChangeText={setPrice} onFocus={() => setFocusField('price')} onBlur={() => setFocusField(null)} />
                </View>
              </View>
              <View style={[styles.fieldGroup, { flex: 1, paddingLeft: 10 }]}>
                <Text style={styles.label}>City (Optional)</Text>
                <View style={[styles.inputWrapper, isFocused('city') && styles.inputWrapperFocused]}>
                  <TextInput style={styles.input} placeholder="e.g. Mumbai" placeholderTextColor={Colors.gray400} value={city} onChangeText={setCity} onFocus={() => setFocusField('city')} onBlur={() => setFocusField(null)} />
                </View>
              </View>
            </View>

          </View>

          <TouchableOpacity style={[styles.publishBtn, submitting && { opacity: 0.7 }]} onPress={handleSubmit} activeOpacity={0.9} disabled={submitting}>
            {submitting ? <ActivityIndicator color={Colors.white} /> : (
              <>
                <Text style={styles.publishBtnText}>Publish Listing</Text>
                <Feather name="arrow-right" size={20} color={Colors.white} />
              </>
            )}
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 20, paddingBottom: 120 },
  headerArea: { marginBottom: 24 },
  pageTitle: { fontFamily: FontFamily.extrabold, fontSize: 32, color: Colors.textPrimary, letterSpacing: -1 },
  pageSubtitle: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.textMuted, marginTop: 4 },

  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1, borderColor: Colors.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.03, shadowRadius: 16, elevation: 2,
    marginBottom: 30,
  },

  fieldGroup: { marginBottom: 20 },
  label: { fontFamily: FontFamily.extrabold, fontSize: 13, color: Colors.textPrimary, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  
  inputWrapper: {
    backgroundColor: Colors.gray50,
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: 16, paddingHorizontal: 16,
  },
  inputWrapperFocused: { backgroundColor: Colors.white, borderColor: Colors.primary },
  input: { flex: 1, paddingVertical: 16, fontFamily: FontFamily.bold, fontSize: 15, color: Colors.textPrimary },
  textArea: { flex: 1, fontFamily: FontFamily.medium, fontSize: 15, color: Colors.textPrimary },

  pill: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: Radius.full, backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border },
  pillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  pillActiveDark: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  pillText: { fontFamily: FontFamily.bold, fontSize: 14, color: Colors.textSecondary },
  pillTextActive: { color: Colors.white },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  splitRow: { flexDirection: 'row', marginTop: 8 },

  publishBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
    backgroundColor: Colors.primary, paddingVertical: 20, borderRadius: 20,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 6,
  },
  publishBtnText: { fontFamily: FontFamily.extrabold, fontSize: 18, color: Colors.white },
});
