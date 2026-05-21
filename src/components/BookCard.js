import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../theme/tokens';

const CONDITION_COLORS = {
  'New':        { color: '#16a34a', bg: '#dcfce7' },
  'Like New':   { color: '#2563eb', bg: '#dbeafe' },
  'Good':       { color: '#d97706', bg: '#fef3c7' },
  'Acceptable': { color: '#64748b', bg: '#f1f5f9' },
};

// ─── Vertical grid card (used in HomeScreen, Wishlist) ────────────────────────
export function BookCardGrid({ book }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  if (!book) return null;

  const coverUri = book.images?.[0] || null;
  const cond = CONDITION_COLORS[book.condition] || CONDITION_COLORS['Acceptable'];
  const cardW = (width - 20 * 2 - 12) / 2; // 2 columns, 20px sides, 12px gap

  return (
    <TouchableOpacity
      style={[styles.gridCard, { width: cardW }]}
      activeOpacity={0.8}
      onPress={() => router.push(`/book/${book._id}`)}
    >
      {/* Cover */}
      <View style={[styles.gridCoverWrap, { height: cardW * 1.3 }]}>
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={styles.gridCover} resizeMode="cover" />
        ) : (
          <View style={styles.gridCoverPlaceholder}>
            <Feather name="book-open" size={32} color={Colors.gray300} />
          </View>
        )}
        <View style={[styles.condBadge, { backgroundColor: cond.bg }]}>
          <Text style={[styles.condBadgeText, { color: cond.color }]}>{book.condition}</Text>
        </View>
      </View>

      {/* Info */}
      <View style={styles.gridInfo}>
        <Text style={styles.gridTitle} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.gridAuthor} numberOfLines={1}>by {book.author}</Text>
        <Text style={styles.gridPrice}>₹{book.price}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Horizontal row card (used in My Listings, chats, detail screens) ─────────
export default function BookCard({ book, showStatus = false }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  if (!book) return null;

  const coverUri = book.images?.[0] || null;
  const cond = CONDITION_COLORS[book.condition] || CONDITION_COLORS['Acceptable'];
  const imgW = 76;

  return (
    <TouchableOpacity
      style={styles.rowCard}
      activeOpacity={0.8}
      onPress={() => router.push(`/book/${book._id}`)}
    >
      <View style={[styles.rowCoverWrap, { width: imgW, height: imgW * 1.35 }]}>
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={styles.rowCover} resizeMode="cover" />
        ) : (
          <View style={styles.rowCoverPlaceholder}>
            <Feather name="book-open" size={24} color={Colors.gray300} />
          </View>
        )}
      </View>

      <View style={styles.rowInfo}>
        <Text style={styles.rowTitle} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.rowAuthor} numberOfLines={1}>by {book.author}</Text>
        <View style={styles.rowBottom}>
          <Text style={styles.rowPrice}>₹{book.price}</Text>
          <View style={[styles.rowCond, { backgroundColor: cond.bg }]}>
            <Text style={[styles.rowCondText, { color: cond.color }]}>{book.condition}</Text>
          </View>
        </View>
      </View>

      <Feather name="chevron-right" size={16} color={Colors.gray300} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // ── Grid card ─────────────────────────────
  gridCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  gridCoverWrap: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  gridCover: { width: '100%', height: '100%' },
  gridCoverPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  condBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
  },
  condBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    textTransform: 'uppercase',
  },
  gridInfo: {
    padding: 10,
    gap: 3,
  },
  gridTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    lineHeight: 18,
  },
  gridAuthor: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.textMuted,
  },
  gridPrice: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: Colors.primary,
    marginTop: 2,
  },

  // ── Row card ─────────────────────────────
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing[3],
    marginBottom: Spacing[2],
    gap: Spacing[3],
  },
  rowCoverWrap: {
    borderRadius: Radius.md,
    overflow: 'hidden',
    flexShrink: 0,
  },
  rowCover: { width: '100%', height: '100%' },
  rowCoverPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.gray100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowInfo: {
    flex: 1,
    gap: Spacing[1],
  },
  rowTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.base,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  rowAuthor: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing[2],
    marginTop: 2,
  },
  rowPrice: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: Colors.primary,
  },
  rowCond: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
  },
  rowCondText: {
    fontFamily: FontFamily.bold,
    fontSize: 9,
    textTransform: 'uppercase',
  },
});
