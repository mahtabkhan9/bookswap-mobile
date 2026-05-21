import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  useWindowDimensions,
  StatusBar
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Colors, FontFamily, FontSize, Spacing, Radius } from '../src/theme/tokens';

const SLIDES = [
  {
    id: '1',
    title: 'Discover Local Books',
    description: 'Find used textbooks, fiction, and academic journals right in your local university or community.',
    icon: 'search',
  },
  {
    id: '2',
    title: 'Secure Chat & Trade',
    description: 'Connect directly with book owners securely to discuss condition and finalize the hand-off.',
    icon: 'message-square',
  },
  {
    id: '3',
    title: 'Swap With Ease',
    description: 'Save money and foster community knowledge. Your next great read is waiting for you.',
    icon: 'book-open',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const viewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const skipToEnd = () => {
    flatListRef.current?.scrollToIndex({ index: SLIDES.length - 1, animated: true });
  };

  const isLastSlide = currentIndex === SLIDES.length - 1;

  const renderItem = ({ item, index }) => (
    <View style={[styles.slide, { width }]}>
      <View style={[styles.iconContainer, { backgroundColor: index === 1 ? Colors.gray100 : Colors.brand50 }]}>
        <Feather name={item.icon} size={64} color={Colors.primary} />
      </View>
      
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: Math.max(Spacing[4], insets.bottom) }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Header */}
      <View style={styles.header}>
        {!isLastSlide ? (
          <TouchableOpacity onPress={skipToEnd} hitSlop={20}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : <View />}
      </View>

      {/* Slider */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        scrollEventThrottle={32}
      />

      {/* Footer Area */}
      <View style={styles.footer}>
        {/* Paginator */}
        <View style={styles.paginator}>
          {SLIDES.map((_, i) => {
            const isActive = i === currentIndex;
            return (
              <View 
                key={i} 
                style={[
                  styles.dot, 
                  isActive ? styles.activeDot : styles.inactiveDot
                ]} 
              />
            );
          })}
        </View>

        {/* Dynamic Action Region */}
        <View style={styles.actionRegion}>
          {isLastSlide ? (
            <View style={styles.finalButtonGroup}>
              <TouchableOpacity 
                style={styles.btnPrimary} 
                activeOpacity={0.85}
                onPress={() => router.push('/(auth)/login')}
              >
                <Text style={styles.btnPrimaryText}>Log In</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.btnSecondary} 
                activeOpacity={0.85}
                onPress={() => router.push('/(auth)/register')}
              >
                <Text style={styles.btnSecondaryText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.btnPrimary} 
              activeOpacity={0.85}
              onPress={() => {
                flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
              }}
            >
              <Text style={styles.btnPrimaryText}>Next</Text>
              <Feather name="arrow-right" size={20} color={Colors.white} style={{ marginLeft: Spacing[2] }} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    height: 50,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: Spacing[6],
  },
  skipText: {
    fontFamily: FontFamily.semibold,
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing[8],
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing[10],
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontFamily: FontFamily.extrabold,
    fontSize: FontSize['3xl'],
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing[4],
    letterSpacing: -0.5,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: Spacing[6],
    paddingTop: Spacing[4],
    alignItems: 'center',
  },
  paginator: {
    flexDirection: 'row',
    justifyContent: 'center',
    height: 10,
    marginBottom: Spacing[10],
    gap: 8,
  },
  dot: {
    height: 10,
    borderRadius: 5,
  },
  activeDot: {
    width: 28,
    backgroundColor: Colors.primary,
  },
  inactiveDot: {
    width: 10,
    backgroundColor: Colors.gray300,
  },
  actionRegion: {
    width: '100%',
    minHeight: 140,
    justifyContent: 'center',
  },
  btnPrimary: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: Colors.white,
  },
  finalButtonGroup: {
    width: '100%',
    gap: Spacing[3],
  },
  btnSecondary: {
    width: '100%',
    height: 56,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.textPrimary,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
});
