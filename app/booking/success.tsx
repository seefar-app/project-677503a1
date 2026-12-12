import React, { useEffect, useRef } from 'react';
import { Animated, Linking, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME } from '@/constants/data';
import { t } from '@/constants/i18n';
import { Button } from '@/components/ui/Button';
import { ZelligeMark } from '@/components/shared/ZelligeMark';

export default function Success() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const booking = useBookingStore((s) => s.lastBooking);
  const scale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 12 }).start();
  }, [scale]);

  if (!booking) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: c.background }}>
        <Button title={t('home', lang)} onPress={() => router.replace('/(tabs)')} />
      </View>
    );
  }
  const service = SERVICES.find((s) => s.id === booking.service_id)!;
  const center = CENTERS.find((x) => x.id === booking.center_id)!;

  return (
    <View
      className="flex-1 items-center px-6"
      style={{ backgroundColor: c.background, paddingTop: insets.top + 56, paddingBottom: insets.bottom + 20 }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <ZelligeMark size={110} color={c.primary} filled strokeWidth={1.6} />
      </Animated.View>
      <Text className="mt-6 text-center text-3xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
        {t('success', lang)}
      </Text>
      <Text className="mt-2 text-center text-sm" style={{ color: c.muted }}>
        {SERVICE_NAME(service, lang)} · {CENTER_NAME(center, lang)}
      </Text>
      <Text className="mt-1 text-sm font-semibold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
        {booking.date} · {booking.time}
      </Text>

      <View className="mt-8 items-center rounded-2xl px-8 py-5" style={{ backgroundColor: c.card }}>
        <Text className="text-xs font-medium uppercase" style={{ color: c.muted, letterSpacing: 1 }}>
          {t('code', lang)}
        </Text>
        <Text className="mt-1 text-4xl font-extrabold" style={{ color: c.primary, letterSpacing: 6 }} selectable>
          {booking.code}
        </Text>
      </View>

      <View className="flex-1" />
      <View className="w-full" style={{ gap: 10 }}>
        <Button
          title={t('directions', lang)}
          variant="secondary"
          onPress={() => Linking.openURL(`https://maps.google.com/?q=${center.latitude},${center.longitude}`)}
        />
        <Button title={t('bookings', lang)} onPress={() => router.replace('/(tabs)/bookings')} />
      </View>
    </View>
  );
}