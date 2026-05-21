import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { 
  useFonts, 
  Inter_300Light, 
  Inter_400Regular, 
  Inter_500Medium, 
  Inter_600SemiBold, 
  Inter_700Bold, 
  Inter_800ExtraBold 
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import AnimatedSplash from '../src/components/AnimatedSplash';

// Keep the native splash screen visible while we load resources
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { isLoggedIn, loading: authLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);

  // ── Handle Redirection Logic ─────────────────────────────────────────────
  useEffect(() => {
    // Do not attempt to redirect if auth is restoring or custom splash is still animating
    if (authLoading || showSplash) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';

    if (!isLoggedIn) {
      // If not logged in and not currently in onboarding or auth flows, force to onboarding
      if (!inOnboarding && !inAuthGroup) {
        router.replace('/onboarding');
      }
    } else {
      // If logged in but currently in auth/onboarding, send to app main (tabs)
      if (inAuthGroup || inOnboarding) {
        router.replace('/(tabs)');
      }
    }
  }, [isLoggedIn, authLoading, segments, showSplash]);

  if (showSplash) {
    return <AnimatedSplash onFinish={() => setShowSplash(false)} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="chat/[recipientId]" />
      <Stack.Screen name="chats" />
      <Stack.Screen name="book/[id]" />
      <Stack.Screen name="credits" />
      <Stack.Screen name="wishlist" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  // Hide native splash screen once fonts are ready
  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
