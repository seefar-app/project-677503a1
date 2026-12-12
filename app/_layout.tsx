import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/hooks/useTheme';
import { ZelligeMark } from '@/components/shared/ZelligeMark';
import '../global.css';

export default function RootLayout() {
  const c = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const { isInitializing, isAuthenticated, user, initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (isInitializing) return;
    const group = segments[0] as string | undefined;
    const inAuth = group === '(auth)';
    if (!isAuthenticated && !inAuth) {
      router.replace('/(auth)/onboarding');
    } else if (isAuthenticated && (inAuth || group === undefined || group === 'index')) {
      router.replace(user?.role === 'owner' ? '/(owner)/agenda' : '/(tabs)');
    }
  }, [isInitializing, isAuthenticated, segments, user, router]);

  if (isInitializing) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: c.primary }}>
        <ZelligeMark size={96} color="#ffffff" strokeWidth={1.8} />
        <ActivityIndicator color="#ffffff" style={{ marginTop: 28 }} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(owner)" />
          <Stack.Screen name="service/[id]" />
          <Stack.Screen name="center/[id]" />
          <Stack.Screen name="booking/slots" />
          <Stack.Screen name="booking/confirm" />
          <Stack.Screen name="booking/success" options={{ gestureEnabled: false }} />
          <Stack.Screen name="booking/[id]" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}