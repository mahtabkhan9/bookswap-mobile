import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, StatusBar,
  useWindowDimensions, FlatList, Share, Platform
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Feather, FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../../src/config/api';
import { useAuth } from '../../src/context/AuthContext';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../../src/theme/tokens';

const CONDITION_COLORS = {
  'New':        { color: '#059669', bg: '#ecfdf5', dot: '#10b981' },
  'Like New':   { color: '#2563eb', bg: '#eff6ff', dot: '#3b82f6' },
  'Good':       { color: '#d97706', bg: '#fffbeb', dot: '#f59e0b' },
  'Acceptable': { color: '#64748b', bg: '#f8fafc', dot: '#94a3b8' },
};

export default function BookDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);
  const [wlLoading, setWlLoading] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  const imageSize = width * 1.05; // High impact taller square-ish area

  const fetchAllDetails = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch Book Details
      const bookRes = await api.get(`/api/books/${id}`);
      setBook(bookRes.data);

      // 2. Fetch Wishlist status if logged in
      if (user) {
        const wlRes = await api.get('/api/wishlist');
        // check if current bookId matches any item._id in user's populated wishlist array
        const isWl = wlRes.data.wishlist?.some(item => String(item._id) === String(id));
        setWishlisted(!!isWl);
      }
    } catch (err) {
      console.warn('Error loading details:', err.message);
      Alert.alert('Error', 'Could not fetch listing details.');
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    fetchAllDetails();
  }, [fetchAllDetails]);

  const handleWishlist = async () => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    setWlLoading(true);
    try {
      // Use the correct backend route
      const res = await api.post(`/api/wishlist/${id}`);
      setWishlisted(res.data.wishlisted);
    } catch (err) {
      console.warn('Wishlist toggle fail:', err.message);
      Alert.alert('Error', 'Could not update wishlist');
    } finally {
      setWlLoading(false);
    }
  };

  const handleShare = async () => {
    if (!book) return;
    try {
      await Share.share({
        message: `Check out this book on BookSwap: "${book.title}" by ${book.author}. Price: ₹${book.price}`,
      });
    } catch (err) {
      console.warn(err);
    }
  };

  const handleChat = () => {
    if (!user) { router.push('/(auth)/login'); return; }
    if (user._id === book.seller?._id) {
      Alert.alert('Hint', "You can't chat with yourself.");
      return;
    }
    router.push(`/chat/${book.seller._id}`);
  };

  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!book) {
    return (
      <View style={styles.centerScreen}>
        <Feather name="alert-circle" size={48} color={Colors.textMuted} style={{ marginBottom: 16 }} />
        <Text style={styles.errorTitle}>Book Not Found</Text>
        <Text style={styles.errorSub}>This listing may have been removed.</Text>
        <TouchableOpacity style={styles.backFillBtn} onPress={() => router.back()}>
          <Text style={styles.backFillText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOwner = user?._id === book.seller?._id;
  const images = book.images?.length > 0 ? book.images : [null];
  const condStyle = CONDITION_COLORS[book.condition] || CONDITION_COLORS['Acceptable'];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

      {/* Custom Dynamic Top Navigation Bar (Floating) */}
      <View style={[styles.navbar, { top: insets.top + 10 }]}>
        <TouchableOpacity style={styles.navCircle} onPress={() => router.back()} activeOpacity={0.85}>
          <Feather name="chevron-left" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <TouchableOpacity style={styles.navCircle} onPress={handleShare} activeOpacity={0.85}>
            <Feather name="share-2" size={18} color={Colors.textPrimary} />
          </TouchableOpacity>
          {!isOwner && (
            <TouchableOpacity 
              style={[styles.navCircle, wishlisted && styles.navCircleActive]} 
              onPress={handleWishlist} 
              disabled={wlLoading}
              activeOpacity={0.85}
            >
              {wlLoading ? (
                <ActivityIndicator size="small" color={wishlisted ? '#fff' : Colors.primary} />
              ) : (
                <Feather name="heart" size={18} color={wishlisted ? Colors.white : Colors.textPrimary} fill={wishlisted ? Colors.white : 'transparent'} />
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        bounces={false} 
        contentContainerStyle={{ paddingBottom: isOwner ? 40 : 120 }}
      >
        {/* 1. Hero Image Gallery Section */}
        <View style={[styles.galleryContainer, { height: imageSize }]}>
          <FlatList
            data={images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setActiveImg(Math.round(e.nativeEvent.contentOffset.x / width))}
            renderItem={({ item }) => (
              <View style={{ width, height: imageSize }}>
                {item ? (
                  <Image source={{ uri: item }} style={styles.galleryImg} resizeMode="cover" />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Feather name="book" size={64} color={Colors.gray300} />
                    <Text style={styles.noImgText}>No Image Available</Text>
                  </View>
                )}
              </View>
            )}
            keyExtractor={(_, i) => i.toString()}
          />
          
          {/* Gradient Overlay at bottom of image for text readability */}
          <View style={styles.imgBottomShadow} />

          {/* Aesthetic Pagination Pills */}
          {images.length > 1 && (
            <View style={styles.paginationOverlay}>
              {images.map((_, idx) => (
                <View 
                  key={idx} 
                  style={[styles.pageDot, activeImg === idx && styles.pageDotActive]} 
                />
              ))}
            </View>
          )}
        </View>

        {/* 2. Main Informative Card Content */}
        <View style={styles.body}>
          
          {/* Top Row Tags */}
          <View style={styles.tagRow}>
            <View style={[styles.statusBadge, { backgroundColor: condStyle.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: condStyle.dot }]} />
              <Text style={[styles.statusText, { color: condStyle.color }]}>{book.condition}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{book.category}</Text>
            </View>
          </View>

          {/* Heading Group */}
          <View style={styles.headerGroup}>
            <Text style={styles.mainTitle} numberOfLines={3}>{book.title}</Text>
            <View style={styles.authorRow}>
              <Text style={styles.authorLabel}>Written by </Text>
              <Text style={styles.authorName}>{book.author}</Text>
            </View>
          </View>

          {/* High Impact Pricing Row */}
          <View style={styles.primePriceRow}>
            <View>
              <Text style={styles.offerLabel}>SPECIAL PRICE</Text>
              <View style={styles.priceWrap}>
                <Text style={styles.priceSymbol}>₹</Text>
                <Text style={styles.priceValue}>{book.price}</Text>
              </View>
            </View>
            <View style={styles.secureBadge}>
              <Feather name="shield" size={14} color="#059669" />
              <Text style={styles.secureText}>Verified Listing</Text>
            </View>
          </View>

          <View style={styles.lineBreak} />

          {/* Specification Grid (Quick Glance) */}
          <Text style={styles.sectionHeader}>Specifications</Text>
          <View style={styles.specsGrid}>
            <View style={styles.specCard}>
              <View style={[styles.specIconBox, { backgroundColor: '#e0f2fe' }]}>
                <Feather name="map-pin" size={16} color="#0284c7" />
              </View>
              <View>
                <Text style={styles.specVal} numberOfLines={1}>{book.location?.city || 'Local'}</Text>
                <Text style={styles.specKey}>Location</Text>
              </View>
            </View>
            <View style={styles.specCard}>
              <View style={[styles.specIconBox, { backgroundColor: '#fef3c7' }]}>
                <Feather name="calendar" size={16} color="#d97706" />
              </View>
              <View>
                <Text style={styles.specVal}>
                  {new Date(book.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
                <Text style={styles.specKey}>Listed On</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionHeader}>About the Book</Text>
            <Text style={styles.descriptionText}>
              {book.description || "The seller hasn't provided a description for this item."}
            </Text>
          </View>

          <View style={styles.lineBreak} />

          {/* Premium Seller Section */}
          {book.seller && (
            <View style={styles.sellerSection}>
              <View style={styles.sellerHeaderRow}>
                <Text style={styles.sectionHeader}>Seller Information</Text>
                {book.seller.rating > 0 && (
                  <View style={styles.ratingCapsule}>
                    <FontAwesome name="star" size={12} color="#f59e0b" />
                    <Text style={styles.ratingText}>{book.seller.rating.toFixed(1)}</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.sellerBox}>
                <View style={styles.sellerPic}>
                  {book.seller.avatar ? (
                    <Image source={{ uri: book.seller.avatar }} style={styles.sellerAvatarImg} />
                  ) : (
                    <Text style={styles.sellerLetter}>
                      {book.seller.name?.[0]?.toUpperCase() || 'U'}
                    </Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sellerFullName}>{book.seller.name}</Text>
                  <View style={styles.sellerCityRow}>
                    <MaterialCommunityIcons name="map-marker-outline" size={13} color={Colors.textMuted} />
                    <Text style={styles.sellerMetaText}>{book.seller.city || 'India'}, Member</Text>
                  </View>
                </View>
                {!isOwner && (
                  <TouchableOpacity style={styles.viewProfileBtn}>
                    <Text style={styles.viewProfileText}>View</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

        </View>
      </ScrollView>

      {/* Action Bottom Bar (Fixed floating style) */}
      {!isOwner && (
        <View style={[styles.stickyFooter, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <TouchableOpacity style={styles.chatActionBtn} onPress={handleChat} activeOpacity={0.9}>
            <LinearGradientPlaceholder />
            <Feather name="message-circle" size={20} color={Colors.white} />
            <Text style={styles.chatActionText}>Interested? Chat Now</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// Since LinearGradient might not be auto-available globally without importing Expo-Linear-Gradient specifically,
// we'll just simulate it cleanly via style, or wrap in an absolute view.
function LinearGradientPlaceholder() {
  return (
    <View style={{
      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: Colors.primary, borderRadius: Radius.xl,
      zIndex: -1,
    }} />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  centerScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white, padding: 20 },
  
  // Custom Floating Nav Bar
  navbar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 100,
  },
  navCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  navCircleActive: {
    backgroundColor: '#ef4444',
    borderColor: '#ef4444',
  },

  // Hero Gallery
  galleryContainer: {
    width: '100%',
    backgroundColor: Colors.gray50,
    position: 'relative',
  },
  galleryImg: { width: '100%', height: '100%' },
  imagePlaceholder: {
    flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.gray50,
  },
  noImgText: { fontFamily: FontFamily.medium, fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 8 },
  imgBottomShadow: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    height: 60,
    backgroundColor: 'transparent', // simulated gradient fades usually go here. For white bg app, keeping clean.
  },
  paginationOverlay: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pageDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  pageDotActive: { backgroundColor: Colors.white, width: 14 },

  // Body Content
  body: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: Colors.white,
    marginTop: -24, // creates immersive overlap
    paddingHorizontal: 24,
    paddingTop: 28,
  },

  tagRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontFamily: FontFamily.bold, fontSize: 11, textTransform: 'uppercase' },
  categoryBadge: {
    backgroundColor: Colors.gray50, borderWidth: 1, borderColor: Colors.border,
    paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16,
  },
  categoryText: { fontFamily: FontFamily.bold, fontSize: 11, color: Colors.textSecondary, textTransform: 'uppercase' },

  headerGroup: { marginBottom: 20 },
  mainTitle: {
    fontFamily: FontFamily.extrabold, fontSize: 26,
    color: Colors.textPrimary, letterSpacing: -0.5, lineHeight: 34,
    marginBottom: 6,
  },
  authorRow: { flexDirection: 'row', alignItems: 'center' },
  authorLabel: { fontFamily: FontFamily.regular, fontSize: 15, color: Colors.textMuted },
  authorName: { fontFamily: FontFamily.bold, fontSize: 15, color: Colors.textPrimary },

  primePriceRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end',
    backgroundColor: Colors.brand50, borderRadius: Radius.xl,
    padding: 20, marginBottom: 24,
    borderWidth: 1, borderColor: Colors.primaryBorder,
  },
  offerLabel: { fontFamily: FontFamily.bold, fontSize: 10, color: Colors.primary, letterSpacing: 1 },
  priceWrap: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 2 },
  priceSymbol: { fontFamily: FontFamily.bold, fontSize: 18, color: Colors.primary, marginTop: 4, marginRight: 1 },
  priceValue: { fontFamily: FontFamily.extrabold, fontSize: 32, color: Colors.primary, letterSpacing: -1 },
  secureBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#d1fae5', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8,
  },
  secureText: { fontFamily: FontFamily.bold, fontSize: 11, color: '#065f46' },

  lineBreak: { height: 1, backgroundColor: Colors.divider, marginVertical: 16 },

  sectionHeader: { fontFamily: FontFamily.extrabold, fontSize: FontSize.lg, color: Colors.textPrimary, marginBottom: 14 },
  
  // Specs Grid
  specsGrid: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  specCard: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.gray50, borderWidth: 1, borderColor: Colors.border,
    padding: 16, borderRadius: Radius.lg,
  },
  specIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  specVal: { fontFamily: FontFamily.bold, fontSize: 14, color: Colors.textPrimary },
  specKey: { fontFamily: FontFamily.medium, fontSize: 11, color: Colors.textMuted, marginTop: 1 },

  descriptionSection: { marginBottom: 12 },
  descriptionText: {
    fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 26,
    color: Colors.textSecondary,
  },

  // Seller Profile Box
  sellerSection: { marginTop: 8 },
  sellerHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  ratingCapsule: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#fffbeb', paddingVertical: 4, paddingHorizontal: 8,
    borderRadius: 12, borderWidth: 1, borderColor: '#fde68a',
  },
  ratingText: { fontFamily: FontFamily.bold, fontSize: 12, color: '#b45309' },
  sellerBox: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 16, backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: Radius.xl,
  },
  sellerPic: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: Colors.brand50, alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  sellerAvatarImg: { width: '100%', height: '100%' },
  sellerLetter: { fontFamily: FontFamily.extrabold, fontSize: 22, color: Colors.primary },
  sellerFullName: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.textPrimary },
  sellerCityRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  sellerMetaText: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.textMuted },
  viewProfileBtn: {
    backgroundColor: Colors.gray50, paddingVertical: 6, paddingHorizontal: 12,
    borderRadius: 8, borderWidth: 1, borderColor: Colors.border,
  },
  viewProfileText: { fontFamily: FontFamily.bold, fontSize: 12, color: Colors.textSecondary },

  // Sticky Footer
  stickyFooter: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingTop: 14, paddingHorizontal: 24,
    borderTopWidth: 1, borderTopColor: Colors.divider,
  },
  chatActionBtn: {
    height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    position: 'relative',
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  chatActionText: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.white, letterSpacing: -0.2 },

  // Error States
  errorTitle: { fontFamily: FontFamily.extrabold, fontSize: 22, color: Colors.textPrimary },
  errorSub: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.textMuted, marginTop: 4, marginBottom: 24 },
  backFillBtn: { backgroundColor: Colors.textPrimary, paddingVertical: 14, paddingHorizontal: 32, borderRadius: Radius.full },
  backFillText: { fontFamily: FontFamily.bold, color: Colors.white, fontSize: 15 },
});
