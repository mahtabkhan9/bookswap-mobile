import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
  ScrollView, useWindowDimensions, Image, StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import ScreenWrapper from '../../src/components/ScreenWrapper';
import { BookCardGrid } from '../../src/components/BookCard';
import EmptyState from '../../src/components/EmptyState';
import api from '../../src/config/api';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../../src/theme/tokens';
import { useAuth } from '../../src/context/AuthContext';

const CATEGORIES = [
  { label: 'Engineering',      icon: 'cpu',        bg: '#eff6ff', color: '#3b82f6' },
  { label: 'Computer Science', icon: 'code',       bg: '#f0fdf4', color: '#22c55e' },
  { label: 'Medical',          icon: 'activity',   bg: '#fef2f2', color: '#ef4444' },
  { label: 'Mathematics',      icon: 'percent',    bg: '#fffbeb', color: '#f59e0b' },
  { label: 'Science',          icon: 'zap',        bg: '#faf5ff', color: '#a855f7' },
  { label: 'Law',              icon: 'briefcase',  bg: '#fdf4ff', color: '#d946ef' },
  { label: 'Fiction',          icon: 'book-open',  bg: '#ecfeff', color: '#06b6d4' },
  { label: 'Self Help',        icon: 'star',       bg: '#fefce8', color: '#eab308' },
];

// ─── Promo Banner ───────────────────────────────────────────────────────────
function PromoBanner() {
  const router = useRouter();
  return (
    <View style={bs.promoCard}>
      <View style={bs.promoBgDecor} />
      <View style={bs.promoBgDecor2} />
      <View style={bs.promoLeft}>
        <View style={bs.promoBadge}>
          <Text style={bs.promoBadgeText}>NEW TO BOOKSWAP?</Text>
        </View>
        <Text style={bs.promoTitle}>Discover & Trade{'\n'}Local Books</Text>
        <Text style={bs.promoMetaText}>Join our student community</Text>
        <TouchableOpacity style={bs.promoBtn} activeOpacity={0.85} onPress={() => router.push('/explore')}>
          <Text style={bs.promoBtnText}>Start Exploring</Text>
          <Feather name="arrow-right" size={14} color={Colors.primary} />
        </TouchableOpacity>
      </View>
      <View style={bs.promoRight}>
        <MaterialCommunityIcons name="book-education-outline" size={70} color="rgba(255,255,255,0.9)" />
      </View>
    </View>
  );
}

// ─── Single-book slide (Slides 2 & 3) ────────────────────────────────────────
function BookSlide({ book, index }) {
  const router = useRouter();
  if (!book) return null;
  const coverUri = book.images?.[0] || null;
  const COND_COLORS = {
    'New':      { color: '#059669', bg: '#dcfce7' },
    'Like New': { color: '#2563eb', bg: '#dbeafe' },
    'Good':     { color: '#d97706', bg: '#fef3c7' },
    'Acceptable':{ color: '#475569', bg: '#f1f5f9' },
  };
  const cond = COND_COLORS[book.condition] || COND_COLORS['Acceptable'];

  return (
    <TouchableOpacity
      style={bs.bookSlide}
      activeOpacity={0.9}
      onPress={() => router.push(`/book/${book._id}`)}
    >
      {/* Decorative background circle */}
      <View style={bs.bookSlideBgDecor} />

      <View style={bs.slideHeader}>
        <View style={bs.slideBadge}>
          <Feather name={index === 1 ? 'zap' : 'trending-up'} size={14} color={Colors.white} />
          <Text style={bs.slideBadgeText}>{index === 1 ? 'JUST ADDED' : 'TRENDING NOW'}</Text>
        </View>
        <View style={[bs.condPill, { backgroundColor: cond.bg, borderColor: cond.color }]}>
          <Text style={[bs.condPillText, { color: cond.color }]}>{book.condition}</Text>
        </View>
      </View>

      <View style={bs.bookSlideInner}>
        <View style={bs.bookCoverWrap}>
          {coverUri ? (
            <Image source={{ uri: coverUri }} style={bs.bookCoverImg} resizeMode="cover" />
          ) : (
            <View style={bs.bookCoverPlaceholder}>
              <Feather name="book" size={32} color={Colors.gray300} />
            </View>
          )}
        </View>

        <View style={bs.bookDetails}>
          <View>
            <Text style={bs.bookSlideTitle} numberOfLines={2}>{book.title}</Text>
            <Text style={bs.bookSlideAuthor} numberOfLines={1}>by {book.author}</Text>
          </View>
          <View style={bs.pricingRow}>
            <View>
              <Text style={bs.priceLabel}>PRICE</Text>
              <Text style={bs.bookSlidePrice}>₹{book.price}</Text>
            </View>
            <View style={bs.chatCta}>
              <Feather name="arrow-right" size={16} color={Colors.white} />
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Slider ────────────────────────────────────────────────────────────────────
function BannerSlider({ latestBooks }) {
  const { width } = useWindowDimensions();
  const sliderWidth = width - 40;
  const flatListRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    { id: 'promo', type: 'promo' },
    { id: 'book0', type: 'book', index: 1 },
    { id: 'book1', type: 'book', index: 2 },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      const next = (activeSlide + 1) % slides.length;
      flatListRef.current?.scrollToIndex({ index: next, animated: true });
      setActiveSlide(next);
    }, 4500);
    return () => clearInterval(interval);
  }, [activeSlide]);

  return (
    <View style={{ marginHorizontal: 20, marginBottom: 24 }}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(e) => {
          setActiveSlide(Math.round(e.nativeEvent.contentOffset.x / sliderWidth));
        }}
        getItemLayout={(_, i) => ({ length: sliderWidth, offset: sliderWidth * i, index: i })}
        renderItem={({ item }) => (
          <View style={{ width: sliderWidth }}>
            {item.type === 'promo'
              ? <PromoBanner />
              : <BookSlide book={latestBooks[item.index - 1]} index={item.index} />
            }
          </View>
        )}
      />
      <View style={bs.dotsRow}>
        {slides.map((_, i) => (
          <View key={i} style={[bs.dot, activeSlide === i && bs.dotActive]} />
        ))}
      </View>
    </View>
  );
}

const bs = StyleSheet.create({
  promoCard: {
    backgroundColor: '#0f172a',
    borderRadius: 24, padding: 24, flexDirection: 'row', overflow: 'hidden', minHeight: 180,
    shadowColor: '#0f172a', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 10, elevation: 5,
  },
  promoBgDecor: { position: 'absolute', top: -50, right: -20, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.05)' },
  promoBgDecor2: { position: 'absolute', bottom: -30, right: 60, width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.03)' },
  promoLeft: { flex: 1, justifyContent: 'center', zIndex: 2 },
  promoBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 8, marginBottom: 10 },
  promoBadgeText: { fontFamily: FontFamily.bold, fontSize: 10, color: '#93c5fd', letterSpacing: 1 },
  promoTitle: { fontFamily: FontFamily.extrabold, fontSize: 24, color: Colors.white, lineHeight: 28, letterSpacing: -0.5, marginBottom: 4 },
  promoMetaText: { fontFamily: FontFamily.medium, fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 14 },
  promoBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: Colors.white, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 14 },
  promoBtnText: { fontFamily: FontFamily.bold, fontSize: 13, color: '#0f172a' },
  promoRight: { width: 80, alignItems: 'flex-end', justifyContent: 'center', zIndex: 1 },

  bookSlide: { 
    backgroundColor: Colors.white, borderRadius: 24, borderWidth: 2, borderColor: '#e2e8f0',
    padding: 20, minHeight: 180, justifyContent: 'space-between', overflow: 'hidden',
    shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 6,
  },
  bookSlideBgDecor: { position: 'absolute', top: -60, right: -40, width: 200, height: 200, borderRadius: 100, backgroundColor: '#f8fafc', zIndex: 0 },
  slideHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, zIndex: 1 },
  slideBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primary, paddingVertical: 6, paddingHorizontal: 12, borderRadius: Radius.full },
  slideBadgeText: { fontFamily: FontFamily.extrabold, fontSize: 10, color: Colors.white, letterSpacing: 0.8 },
  condPill: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: Radius.full, borderWidth: 1 },
  condPillText: { fontFamily: FontFamily.extrabold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  bookSlideInner: { flexDirection: 'row', gap: 18, zIndex: 1, flex: 1 },
  bookCoverWrap: { width: 95, height: 135, borderRadius: 16, overflow: 'hidden', backgroundColor: Colors.gray100, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 2 },
  bookCoverImg: { width: '100%', height: '100%' },
  bookCoverPlaceholder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  bookDetails: { flex: 1, justifyContent: 'space-between', paddingVertical: 4 },
  bookSlideTitle: { fontFamily: FontFamily.extrabold, fontSize: 18, color: Colors.textPrimary, lineHeight: 22, letterSpacing: -0.5, marginBottom: 6 },
  bookSlideAuthor: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.textMuted },
  pricingRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 12 },
  priceLabel: { fontFamily: FontFamily.bold, fontSize: 10, color: Colors.textMuted, letterSpacing: 1, marginBottom: 2 },
  bookSlidePrice: { fontFamily: FontFamily.extrabold, fontSize: 26, color: Colors.textPrimary, letterSpacing: -1, lineHeight: 28 },
  chatCta: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.textPrimary, alignItems: 'center', justifyContent: 'center', shadowColor: Colors.textPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 4 },

  dotsRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 14 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.gray200 },
  dotActive: { width: 18, backgroundColor: Colors.primary },
});

// ─── Main Home Screen ─────────────────────────────────────────────────────────
export default function HomeScreen() {
  const router = useRouter();
  const { user, unreadCount } = useAuth();

  const [books,       setBooks]       = useState([]);
  const [latestBooks, setLatestBooks] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);

  const fetchBooks = useCallback(async () => {
    try {
      const res = await api.get('/api/books', { params: { limit: 6 } });
      const newBooks = res.data.books || [];
      setBooks(newBooks);
      setLatestBooks(newBooks.slice(0, 3));
    } catch (err) {
      console.warn('Fetch books:', err.message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const handleRefresh  = () => { setRefreshing(true); fetchBooks(); };

  const renderHeader = () => (
    <>
      {/* Top Greeting Bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.logoText}>
            Book<Text style={{ color: Colors.primary }}>Swap</Text>.
          </Text>
          <Text style={styles.greetingText}>Hi, {user?.name?.split(' ')[0] || 'Reader'} 👋</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionIconBtn} onPress={() => router.push('/chats')} activeOpacity={0.75}>
            <View style={{ position: 'relative' }}>
              <Feather name="message-circle" size={20} color={Colors.textPrimary} />
              {unreadCount > 0 && <View style={styles.redDot} />}
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIconBtn} onPress={() => router.push('/wishlist')} activeOpacity={0.75}>
            <Feather name="heart" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Banner Slider */}
      <BannerSlider latestBooks={latestBooks} />

      {/* Categories (Stunning Grid/Row) */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Browse by Subject</Text>
        <TouchableOpacity onPress={() => router.push('/explore')}>
          <Text style={styles.seeAllText}>See all</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.catScroll}>
        {CATEGORIES.map(({ label, icon, bg, color }) => (
          <TouchableOpacity 
            key={label} 
            style={styles.catCard} 
            activeOpacity={0.8}
            onPress={() => router.push(`/explore?category=${encodeURIComponent(label)}`)}
          >
            <View style={[styles.catIconBox, { backgroundColor: bg }]}>
              <Feather name={icon} size={22} color={color} />
            </View>
            <Text style={styles.catCardText}>{label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Recommended Listings Header */}
      <View style={[styles.sectionHeader, { marginTop: 32 }]}>
        <Text style={styles.sectionTitle}>Fresh Discoveries</Text>
      </View>
    </>
  );

  const renderFooter = () => (
    <View style={styles.footerWrap}>
      <TouchableOpacity 
        style={styles.exploreMoreBtn} 
        activeOpacity={0.85}
        onPress={() => router.push('/explore')}
      >
        <Text style={styles.exploreMoreText}>Explore all listings</Text>
        <Feather name="arrow-right" size={18} color={Colors.white} />
      </TouchableOpacity>

      <View style={styles.brandFooter}>
        <Text style={styles.brandFooterTagline}>Live Local. Read Global.</Text>
        <Text style={styles.brandFooterLogo}>BOOKSWAP</Text>
        <Text style={[styles.brandFooterText, { marginTop: 8 }]}>Made with ❤️ in India</Text>
        <Text style={[styles.brandFooterText, { marginTop: 2 }]}>by Mahtab</Text>
      </View>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <ScreenWrapper>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.white} translucent />
        {renderHeader()}
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <FlatList
        data={books}
        numColumns={2}
        keyExtractor={(item) => item._id}
        columnWrapperStyle={styles.columnWrapper}
        renderItem={({ item }) => <BookCardGrid book={item} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} />}
        ListEmptyComponent={<EmptyState icon="book" title="No books available" body="Be the first to list a book!" />}
        bounces={true}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 24,
  },
  greetingText: { fontFamily: FontFamily.semibold, fontSize: 14, color: Colors.textMuted, marginBottom: 2 },
  logoText: { fontFamily: FontFamily.extrabold, fontSize: 26, letterSpacing: -1, color: Colors.textPrimary },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionIconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  redDot: { position: 'absolute', top: -2, right: -4, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.error, borderWidth: 1.5, borderColor: Colors.white },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 20, paddingLeft: 16, paddingRight: 8, paddingVertical: 8,
    marginHorizontal: 20, marginBottom: 28,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 3,
  },
  searchText: { flex: 1, fontFamily: FontFamily.medium, fontSize: 15, color: Colors.textMuted },
  searchAction: {
    width: 36, height: 36, borderRadius: 14,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },

  sectionHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 16 },
  sectionTitle: { fontFamily: FontFamily.extrabold, fontSize: 20, color: Colors.textPrimary, letterSpacing: -0.5 },
  seeAllText: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.primary },

  catScroll: { paddingHorizontal: 20, gap: 16, paddingBottom: 10 },
  catCard: { width: 85, alignItems: 'center', gap: 10 },
  catIconBox: {
    width: 64, height: 64, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  catCardText: { fontFamily: FontFamily.bold, fontSize: 11, color: Colors.textPrimary, textAlign: 'center' },

  columnWrapper: { paddingHorizontal: 20, gap: 12, marginBottom: 12 },
  listContent: { paddingBottom: 100, flexGrow: 1 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },

  footerWrap: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  exploreMoreBtn: {
    backgroundColor: Colors.primary,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18, borderRadius: 20,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 6,
  },
  exploreMoreText: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.white, letterSpacing: -0.2 },

  brandFooter: { marginTop: 48, marginBottom: 20, alignItems: 'center', opacity: 0.6 },
  brandFooterTagline: { fontFamily: FontFamily.bold, fontSize: 11, color: Colors.gray400, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4 },
  brandFooterLogo: { fontFamily: FontFamily.extrabold, fontSize: 40, letterSpacing: 4, color: Colors.gray300 },
  brandFooterRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  brandFooterText: { fontFamily: FontFamily.bold, fontSize: 12, color: Colors.gray400, textTransform: 'uppercase', letterSpacing: 1 },
});
