import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, RefreshControl, Image, StatusBar, useWindowDimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, FontAwesome } from '@expo/vector-icons';
import ScreenWrapper from '../../src/components/ScreenWrapper';
import api from '../../src/config/api';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../../src/theme/tokens';
import EmptyState from '../../src/components/EmptyState';

const STATUS_OPTIONS = ['available', 'sold', 'exchanged', 'donated'];

// Inline Premium Status Chip
const PremiumStatusChip = ({ status }) => {
  const configs = {
    available: { bg: '#dcfce7', color: '#16a34a', icon: 'check-circle', label: 'Active' },
    sold:      { bg: '#f3e8ff', color: '#9333ea', icon: 'shopping-bag', label: 'Sold' },
    exchanged: { bg: '#dbeafe', color: '#2563eb', icon: 'refresh-cw', label: 'Exchanged' },
    donated:   { bg: '#fef3c7', color: '#d97706', icon: 'gift', label: 'Donated' },
  };
  const conf = configs[status] || configs.available;
  return (
    <View style={[styles.statusChip, { backgroundColor: conf.bg }]}>
      <Feather name={conf.icon} size={10} color={conf.color} />
      <Text style={[styles.statusText, { color: conf.color }]}>{conf.label}</Text>
    </View>
  );
};

export default function MyListingsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);

  const fetchListings = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await api.get('/api/books/my-listings');
      setBooks(res.data.books || []);
      setStats(res.data.stats || {});
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchListings(); }, []);

  const handleDelete = (bookId) => {
    Alert.alert('Delete Listing', 'Remove this listing permanently?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
          setActionId(bookId);
          try {
            await api.delete(`/api/books/${bookId}`);
            setBooks(prev => prev.filter(b => b._id !== bookId));
          } catch (err) {
            Alert.alert('Error', err.message);
          } finally {
            setActionId(null);
          }
        }
      }
    ]);
  };

  const handleStatusChange = async (bookId, newStatus) => {
    setActionId(bookId);
    try {
      await api.patch(`/api/books/${bookId}/status`, { status: newStatus });
      setBooks(prev => prev.map(b => b._id === bookId ? { ...b, status: newStatus } : b));
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setActionId(null);
    }
  };

  const renderBook = ({ item }) => {
    const isActing = actionId === item._id;
    const coverUri = item.images?.[0] || null;
    const isSoldExchanged = item.status === 'sold' || item.status === 'exchanged';

    return (
      <View style={styles.bookCard}>
        <TouchableOpacity style={styles.bookRow} onPress={() => router.push(`/book/${item._id}`)} activeOpacity={0.8}>
          <View style={styles.coverWrap}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={styles.cover} resizeMode="cover" />
            ) : (
              <View style={styles.coverPlaceholder}>
                <Feather name="book" size={24} color={Colors.gray300} />
              </View>
            )}
          </View>

          <View style={styles.bookInfo}>
            <View style={{ alignSelf: 'flex-start' }}><PremiumStatusChip status={item.status} /></View>
            <Text style={styles.bookTitle} numberOfLines={2}>{item.title}</Text>
            <Text style={styles.bookAuthor} numberOfLines={1}>by {item.author}</Text>
            <Text style={styles.bookPrice}>₹{item.price}</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.actionRow}>
          {isSoldExchanged ? (
            <TouchableOpacity
              style={[styles.actionBtn, styles.relistBtn]}
              onPress={() => Alert.alert('Relist Book', 'Set this listing back to Available?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Relist', onPress: () => handleStatusChange(item._id, 'available') }])}
              activeOpacity={0.7}
              disabled={isActing}
            >
              {isActing ? <ActivityIndicator color={Colors.primary} size="small" /> : (
                <><Feather name="refresh-cw" size={14} color={Colors.primary} /><Text style={styles.relistText}>Relist as Active</Text></>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                Alert.alert(
                  'Update Status', 'Change status to:',
                  STATUS_OPTIONS.filter(s => s !== item.status)
                    .map(s => ({ text: s.charAt(0).toUpperCase() + s.slice(1), onPress: () => handleStatusChange(item._id, s) }))
                    .concat([{ text: 'Cancel', style: 'cancel' }])
                );
              }}
              activeOpacity={0.7}
              disabled={isActing}
            >
              {isActing ? <ActivityIndicator color={Colors.textPrimary} size="small" /> : (
                <><Feather name="edit-2" size={14} color={Colors.textPrimary} /><Text style={styles.updateText}>Edit Status</Text></>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDelete(item._id)}
            activeOpacity={0.7}
            disabled={isActing}
          >
            <Feather name="trash-2" size={14} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const ListHeader = () => (
    <>
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>My Listings</Text>
        <Text style={styles.headerSub}>Manage your bookstore inventory</Text>
      </View>

      {/* Premium Dashboard Stat Card */}
      <View style={styles.premiumDashboard}>
        <View style={styles.dashGlow} />
        <View style={styles.dashRow}>
          <View style={styles.dashStat}>
            <Text style={styles.dashVal}>{stats.active || 0}</Text>
            <Text style={styles.dashLabel}>Active</Text>
          </View>
          <View style={styles.dashDiv} />
          <View style={styles.dashStat}>
            <Text style={styles.dashVal}>{stats.sold || 0}</Text>
            <Text style={styles.dashLabel}>Sold</Text>
          </View>
          <View style={styles.dashDiv} />
          <View style={styles.dashStat}>
            <Text style={[styles.dashVal, { color: '#86efac' }]}>₹{stats.totalRevenue || 0}</Text>
            <Text style={styles.dashLabel}>Revenue</Text>
          </View>
        </View>
      </View>
      
      <View style={styles.listHeaderRow}>
        <Text style={styles.listHeading}>Your Books</Text>
      </View>
    </>
  );

  if (loading) return <View style={styles.loadingBox}><ActivityIndicator size="large" color={Colors.primary} /></View>;

  return (
    <ScreenWrapper>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      <FlatList
        data={books}
        keyExtractor={(item) => item._id}
        renderItem={renderBook}
        ListHeaderComponent={<ListHeader />}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchListings(true)} colors={[Colors.primary]} tintColor={Colors.primary} />}
        ListEmptyComponent={<EmptyState icon="book" title="No inventory" body="You haven't listed any books yet." />}
        showsVerticalScrollIndicator={false}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.white },
  topHeader: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 10 },
  headerTitle: { fontFamily: FontFamily.extrabold, fontSize: 26, color: Colors.textPrimary, letterSpacing: -0.5 },
  headerSub: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.textMuted, marginTop: 4 },

  premiumDashboard: {
    backgroundColor: '#0f172a',
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    marginTop: 10,
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: '#0f172a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 15, elevation: 8,
  },
  dashGlow: { position: 'absolute', top: -30, right: -20, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(59, 130, 246, 0.2)' },
  dashRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dashStat: { flex: 1, alignItems: 'center' },
  dashVal: { fontFamily: FontFamily.extrabold, fontSize: 28, color: Colors.white, marginBottom: 4 },
  dashLabel: { fontFamily: FontFamily.bold, fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 0.5 },
  dashDiv: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.1)' },

  listHeaderRow: { paddingHorizontal: 24, marginBottom: 16 },
  listHeading: { fontFamily: FontFamily.extrabold, fontSize: 18, color: Colors.textPrimary },

  listContent: { paddingBottom: 140, flexGrow: 1 },
  
  bookCard: {
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1, borderColor: Colors.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  bookRow: { flexDirection: 'row', padding: 16, gap: 16, alignItems: 'center' },
  coverWrap: { width: 80, height: 110, borderRadius: 12, overflow: 'hidden', backgroundColor: Colors.gray50 },
  cover: { width: '100%', height: '100%' },
  coverPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bookInfo: { flex: 1 },
  bookTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.textPrimary, lineHeight: 22, marginTop: 10, marginBottom: 2 },
  bookAuthor: { fontFamily: FontFamily.medium, fontSize: 13, color: Colors.textMuted, marginBottom: 8 },
  bookPrice: { fontFamily: FontFamily.extrabold, fontSize: 18, color: Colors.primary },

  statusChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 8 },
  statusText: { fontFamily: FontFamily.bold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 },

  actionRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: Colors.border },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  relistBtn: { backgroundColor: '#eff6ff', borderBottomLeftRadius: 20 },
  relistText: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.primary },
  updateText: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.textPrimary },
  deleteBtn: { flex: 0.3, borderLeftWidth: 1, borderLeftColor: Colors.border },
});
