import React, { useState, useEffect } from 'react';
import { 
  View, Text, TouchableOpacity, ScrollView, StyleSheet, 
  Alert, ActivityIndicator, useWindowDimensions, StatusBar, Linking 
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import api from '../src/config/api';
import { Colors, FontFamily, FontSize, Radius } from '../src/theme/tokens';

const PACKAGES = [
  { credits: 1, price: 49, label: 'Single Listing', desc: 'Perfect for a quick swap', icon: 'zap' },
  { credits: 2, price: 89, label: 'Double Pack', desc: 'Best for occasional sellers', popular: true, icon: 'layers' },
  { credits: 5, price: 199, label: 'Pro Bundle', desc: 'Best value — save 20%', icon: 'star' },
];

export default function CreditsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const px = 24;

  const [balance, setBalance] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [balRes, payRes] = await Promise.all([
        api.get('/api/payments/balance'),
        api.get('/api/payments/my-payments'),
      ]);
      setBalance(balRes.data);
      setPayments(payRes.data || []);
    } catch (err) {
      console.warn('Credits:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (creditsToBuy) => {
    setBuying(creditsToBuy);
    try {
      const res = await api.post('/api/payments/create-order', { creditsToBuy });
      Alert.alert(
        'In-App Purchases Disabled',
        `Order created successfully (ID: ${res.data.id}).\n\nFor security reasons and to comply with app store guidelines, direct payment UI is restricted in this environment. Please complete your transaction on our official secure web portal.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Go to Website', onPress: openWebLink }
        ]
      );
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setBuying(null);
    }
  };

  const openWebLink = () => {
    Linking.openURL('https://bookswap-web-sigma.vercel.app/').catch(() => {
      Alert.alert('Error', 'Could not open the browser. Please visit https://bookswap-web-sigma.vercel.app/ manually.');
    });
  };

  const freeLeft = balance ? Math.max(0, 3 - (balance.freeListingsUsed || 0)) : 0;

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Dynamic Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
          <Feather name="arrow-left" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>BookSwap Plus</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: px }]} showsVerticalScrollIndicator={false}>
        
        {/* Premium Balance Card */}
        <View style={styles.premiumCard}>
          <View style={styles.cardGlow1} />
          <View style={styles.cardGlow2} />
          <Text style={styles.premiumTitle}>Available Credits</Text>
          
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{balance?.credits ?? 0}</Text>
              <Text style={styles.statLabel}>Paid Balance</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{freeLeft}</Text>
              <Text style={styles.statLabel}>Free Listings</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: '#93c5fd' }]}>{(balance?.credits || 0) + freeLeft}</Text>
              <Text style={styles.statLabel}>Total Left</Text>
            </View>
          </View>
        </View>

        {/* Info / Fallback Action Banner */}
        <TouchableOpacity style={styles.infoBanner} activeOpacity={0.9} onPress={openWebLink}>
          <View style={styles.infoIconBox}>
            <Feather name="globe" size={18} color="#0284c7" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.infoBannerTitle}>Payment Gateway Status</Text>
            <Text style={styles.infoBannerText}>
              In-app purchases are temporarily restricted. For seamless secure checkout, please complete your purchases on our official web platform.
            </Text>
            <Text style={styles.infoBannerLink}>bookswap-web-sigma.vercel.app →</Text>
          </View>
        </TouchableOpacity>

        {/* Pricing Tiers */}
        <Text style={styles.sectionHeading}>Select a Package</Text>
        <View style={styles.tiersContainer}>
          {PACKAGES.map((pkg) => (
            <TouchableOpacity 
              key={pkg.credits} 
              style={[styles.tierCard, pkg.popular && styles.tierCardPopular]} 
              activeOpacity={0.9}
              onPress={() => handleBuy(pkg.credits)}
              disabled={buying !== null}
            >
              {pkg.popular && (
                <View style={styles.popularTag}>
                  <Text style={styles.popularTagText}>MOST POPULAR</Text>
                </View>
              )}
              
              <View style={styles.tierTop}>
                <View style={[styles.tierIconBox, pkg.popular && styles.tierIconBoxPopular]}>
                  <Feather name={pkg.icon} size={20} color={pkg.popular ? Colors.white : Colors.primary} />
                </View>
                <Text style={[styles.tierPrice, pkg.popular && { color: Colors.white }]}>₹{pkg.price}</Text>
              </View>
              
              <Text style={[styles.tierLabel, pkg.popular && { color: Colors.white }]}>{pkg.label}</Text>
              <Text style={[styles.tierDesc, pkg.popular && { color: 'rgba(255,255,255,0.7)' }]}>{pkg.desc}</Text>
              
              {buying === pkg.credits && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator color={pkg.popular ? Colors.white : Colors.primary} />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Transaction History */}
        {payments.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.sectionHeading}>Transaction History</Text>
            {payments.map((p) => (
              <View key={p._id} style={styles.historyItem}>
                <View style={styles.historyIcon}>
                  <Feather name="check-circle" size={18} color="#10b981" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyTitle}>
                    {p.creditsPurchased} Credit{p.creditsPurchased !== 1 ? 's' : ''} Bundle
                  </Text>
                  <Text style={styles.historyDate}>
                    {new Date(p.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.historyAmount}>₹{p.amount}</Text>
                  <Text style={styles.historyStatusText}>Successful</Text>
                </View>
              </View>
            ))}
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  loadingScreen: { flex: 1, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingBottom: 100 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: Colors.white,
  },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.gray50, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: FontFamily.extrabold, fontSize: 18, color: Colors.textPrimary },

  // Premium Card
  premiumCard: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    padding: 24,
    marginTop: 10,
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: '#0f172a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 15, elevation: 8,
  },
  cardGlow1: { position: 'absolute', top: -50, right: -20, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(59, 130, 246, 0.15)' },
  cardGlow2: { position: 'absolute', bottom: -30, left: -20, width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(59, 130, 246, 0.1)' },
  premiumTitle: { fontFamily: FontFamily.extrabold, fontSize: 16, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 20 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: FontFamily.extrabold, fontSize: 32, color: Colors.white },
  statLabel: { fontFamily: FontFamily.medium, fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  divider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.1)' },

  // Info Banner
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderRadius: 16,
    padding: 16,
    gap: 14,
    marginBottom: 32,
  },
  infoIconBox: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#e0f2fe', alignItems: 'center', justifyContent: 'center' },
  infoBannerTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: '#0369a1', marginBottom: 4 },
  infoBannerText: { fontFamily: FontFamily.medium, fontSize: 13, color: '#0c4a6e', lineHeight: 20 },
  infoBannerLink: { fontFamily: FontFamily.bold, fontSize: 13, color: '#0284c7', marginTop: 8 },

  sectionHeading: { fontFamily: FontFamily.extrabold, fontSize: 20, color: Colors.textPrimary, letterSpacing: -0.5, marginBottom: 16 },

  // Tiers
  tiersContainer: { gap: 14 },
  tierCard: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 20,
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  tierCardPopular: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  popularTag: { position: 'absolute', top: 0, right: 0, backgroundColor: 'rgba(255,255,255,0.2)', paddingVertical: 4, paddingHorizontal: 12, borderBottomLeftRadius: 14 },
  popularTagText: { fontFamily: FontFamily.bold, fontSize: 10, color: Colors.white, letterSpacing: 1 },
  tierTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  tierIconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.brand50, alignItems: 'center', justifyContent: 'center' },
  tierIconBoxPopular: { backgroundColor: 'rgba(255,255,255,0.15)' },
  tierPrice: { fontFamily: FontFamily.extrabold, fontSize: 26, color: Colors.textPrimary },
  tierLabel: { fontFamily: FontFamily.bold, fontSize: 18, color: Colors.textPrimary, marginBottom: 4 },
  tierDesc: { fontFamily: FontFamily.medium, fontSize: 14, color: Colors.textMuted },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },

  // History
  historySection: { marginTop: 32 },
  historyItem: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.gray50, borderRadius: 16, padding: 16, marginBottom: 10,
    borderWidth: 1, borderColor: Colors.border,
  },
  historyIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  historyTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: Colors.textPrimary },
  historyDate: { fontFamily: FontFamily.medium, fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  historyAmount: { fontFamily: FontFamily.extrabold, fontSize: 16, color: Colors.textPrimary },
  historyStatusText: { fontFamily: FontFamily.bold, fontSize: 11, color: '#10b981', marginTop: 4 },
});
