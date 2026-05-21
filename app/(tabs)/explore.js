import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
  Modal, Pressable, ScrollView, StatusBar
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenWrapper from '../../src/components/ScreenWrapper';
import { BookCardGrid } from '../../src/components/BookCard';
import EmptyState from '../../src/components/EmptyState';
import api from '../../src/config/api';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../../src/theme/tokens';

const CATEGORIES = [
  'All', 'Engineering', 'Computer Science', 'Medical', 'Mathematics', 'Science', 
  'Law', 'Fiction', 'Self Help', 'Commerce', 'Entrance Exams', 'Others'
];
const CONDITIONS = ['All', 'New', 'Like New', 'Good', 'Acceptable'];
const SORT_OPTIONS = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(params.category || 'All');
  const [condition, setCondition] = useState('All');
  const [sortBy, setSortBy] = useState('-createdAt');

  const [showSortModal, setShowSortModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const searchTimer = useRef(null);

  const fetchBooks = useCallback(async (opts = {}) => {
    const { p = 1, kw = search, cat = category, cond = condition, sort = sortBy, reset = false } = opts;
    if (reset) { setLoading(true); setBooks([]); }
    else if (p > 1) setLoadingMore(true);

    try {
      const queryParams = { page: p, limit: 12 };
      if (cat && cat !== 'All') queryParams.category = cat;
      if (cond && cond !== 'All') queryParams.condition = cond;
      if (kw.trim()) queryParams.keyword = kw.trim();
      if (sort) queryParams.sort = sort;

      const res = await api.get('/api/books', { params: queryParams });
      const results = res.data.books || [];
      
      if (reset || p === 1) setBooks(results);
      else setBooks(prev => [...prev, ...results]);
      
      setPage(res.data.page || 1);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      console.warn('Explore fetch error:', err.message);
    } finally {
      setLoading(false); setRefreshing(false); setLoadingMore(false);
    }
  }, [search, category, condition, sortBy]);

  useEffect(() => { fetchBooks({ p: 1, reset: true }); }, [category, condition, sortBy]);

  const handleSearchInput = (txt) => {
    setSearch(txt);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchBooks({ p: 1, reset: true, kw: txt }), 400);
  };

  const handleRefresh = () => { setRefreshing(true); fetchBooks({ p: 1, reset: true }); };
  const handleLoadMore = () => { if (!loadingMore && page < totalPages) fetchBooks({ p: page + 1 }); };

  const activeFilterCount = (category !== 'All' ? 1 : 0) + (condition !== 'All' ? 1 : 0);
  const ActiveSortLabel = SORT_OPTIONS.find(o => o.value === sortBy)?.label || 'Sort';

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      <Text style={styles.pageTitle}>Explore</Text>
      
      {/* Floating Search Bar */}
      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color={Colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search books, authors..."
          placeholderTextColor={Colors.gray400}
          value={search}
          onChangeText={handleSearchInput}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => handleSearchInput('')} style={styles.clearBtn}>
            <Feather name="x" size={16} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories Horizontal Scroller */}
      <View style={{ marginHorizontal: -20 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {CATEGORIES.map(c => {
            const isActive = category === c;
            return (
              <TouchableOpacity
                key={c}
                style={[styles.catPill, isActive && styles.catPillActive]}
                onPress={() => setCategory(c)}
                activeOpacity={0.8}
              >
                <Text style={[styles.catPillText, isActive && styles.catPillTextActive]}>{c}</Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      </View>

      {/* Filter / Sort Row */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => setShowSortModal(true)} activeOpacity={0.8}>
          <Feather name="bar-chart-2" size={16} color={Colors.textPrimary} style={{ transform: [{ rotate: '90deg' }] }} />
          <Text style={styles.actionBtnText}>{ActiveSortLabel}</Text>
          <Feather name="chevron-down" size={14} color={Colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, activeFilterCount > 0 && styles.actionBtnActive]} onPress={() => setShowFilterModal(true)} activeOpacity={0.8}>
          <Feather name="sliders" size={16} color={activeFilterCount > 0 ? Colors.white : Colors.textPrimary} />
          <Text style={[styles.actionBtnText, activeFilterCount > 0 && { color: Colors.white }]}>
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScreenWrapper>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      {loading && !refreshing ? (
        <View style={{ flex: 1 }}>
          {renderHeader()}
          <View style={styles.centerBox}><ActivityIndicator size="large" color={Colors.primary} /></View>
        </View>
      ) : (
        <FlatList
          data={books}
          numColumns={2}
          keyExtractor={(item) => item._id}
          columnWrapperStyle={styles.gridColumnWrapper}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => <BookCardGrid book={item} />}
          ListHeaderComponent={renderHeader}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[Colors.primary]} tintColor={Colors.primary} />}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={Colors.primary} style={{ paddingVertical: 20 }} /> : <View style={{ height: 80 }} />}
          ListEmptyComponent={<EmptyState icon="search" title="No results match" body="Adjust your filters or try searching for something else." />}
        />
      )}

      {/* SORT MODAL */}
      <Modal visible={showSortModal} transparent animationType="slide" onRequestClose={() => setShowSortModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowSortModal(false)}>
          <View style={[styles.bottomSheet, { paddingBottom: insets.bottom || 24 }]}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Sort By</Text>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setShowSortModal(false)}><Feather name="x" size={20} color={Colors.textPrimary} /></TouchableOpacity>
            </View>
            <View style={styles.sheetBody}>
              {SORT_OPTIONS.map((opt) => {
                const active = opt.value === sortBy;
                return (
                  <TouchableOpacity key={opt.value} style={[styles.sheetOption, active && styles.sheetOptionActive]} onPress={() => { setSortBy(opt.value); setShowSortModal(false); }}>
                    <Text style={[styles.sheetOptionText, active && styles.activeText]}>{opt.label}</Text>
                    {active && <Ionicons name="checkmark-circle" size={22} color={Colors.white} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </Pressable>
      </Modal>

      {/* FILTER MODAL */}
      <Modal visible={showFilterModal} transparent animationType="slide" onRequestClose={() => setShowFilterModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowFilterModal(false)}>
          <View style={[styles.bottomSheet, { height: '75%', paddingBottom: insets.bottom || 24 }]}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Advanced Filters</Text>
              <TouchableOpacity onPress={() => { setCategory('All'); setCondition('All'); }} style={styles.resetFilterBtn}>
                <Text style={styles.resetFilterText}>Clear All</Text>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.sheetBodyScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.filterLabel}>Condition</Text>
              <View style={styles.filterChipContainer}>
                {CONDITIONS.map(c => {
                  const active = condition === c;
                  return (
                    <TouchableOpacity key={c} onPress={() => setCondition(c)} style={[styles.filterChip, active && styles.filterChipActive]}>
                      {active && <Feather name="check" size={14} color={Colors.white} style={{ marginRight: 6 }} />}
                      <Text style={[styles.filterChipText, active && styles.activeChipText]}>{c}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.sheetFooter}>
              <TouchableOpacity style={styles.applyBtn} onPress={() => setShowFilterModal(false)} activeOpacity={0.8}>
                <Text style={styles.applyBtnText}>Show Results</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  headerBlock: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 10, backgroundColor: Colors.white },
  pageTitle: { fontFamily: FontFamily.extrabold, fontSize: 32, color: Colors.textPrimary, letterSpacing: -1, marginBottom: 16 },
  
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    paddingHorizontal: 16, paddingVertical: 12,
    borderWidth: 1, borderColor: Colors.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3,
    marginBottom: 20,
  },
  searchInput: { flex: 1, fontFamily: FontFamily.semibold, fontSize: 16, color: Colors.textPrimary, marginLeft: 12 },
  clearBtn: { backgroundColor: Colors.gray300, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

  catScroll: { paddingHorizontal: 20, gap: 10, paddingBottom: 10 },
  catPill: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: Radius.full, backgroundColor: Colors.gray50, borderWidth: 1, borderColor: Colors.border },
  catPillActive: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  catPillText: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.textSecondary },
  catPillTextActive: { color: Colors.white },

  actionRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: Radius.lg, backgroundColor: Colors.gray50, borderWidth: 1, borderColor: Colors.border },
  actionBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  actionBtnText: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.textPrimary },

  gridColumnWrapper: { paddingHorizontal: 20, gap: 16, marginBottom: 16 },
  gridContent: { paddingBottom: 100 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  bottomSheet: { backgroundColor: Colors.white, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, borderBottomWidth: 1, borderBottomColor: Colors.gray100 },
  sheetTitle: { fontFamily: FontFamily.extrabold, fontSize: 20, color: Colors.textPrimary },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.gray50, alignItems: 'center', justifyContent: 'center' },
  
  sheetBody: { padding: 16 },
  sheetOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: Radius.lg, marginBottom: 8 },
  sheetOptionActive: { backgroundColor: Colors.primary },
  sheetOptionText: { fontFamily: FontFamily.bold, fontSize: 16, color: Colors.textSecondary },
  activeText: { color: Colors.white },
  
  sheetBodyScroll: { flex: 1, padding: 24 },
  filterLabel: { fontFamily: FontFamily.extrabold, fontSize: 16, color: Colors.textPrimary, marginBottom: 16 },
  filterChipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 30 },
  filterChip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: Radius.full, backgroundColor: Colors.white, borderWidth: 1.5, borderColor: Colors.border },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontFamily: FontFamily.bold, fontSize: 14, color: Colors.textSecondary },
  activeChipText: { color: Colors.white },
  
  resetFilterBtn: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#fef2f2', borderRadius: Radius.full },
  resetFilterText: { fontFamily: FontFamily.bold, fontSize: 13, color: Colors.error },
  
  sheetFooter: { paddingHorizontal: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: Colors.gray100 },
  applyBtn: { backgroundColor: Colors.textPrimary, paddingVertical: 18, borderRadius: Radius.xl, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  applyBtnText: { fontFamily: FontFamily.extrabold, fontSize: 16, color: Colors.white },
});
