import React from 'react';
import { Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';

export default function CenterProfile() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const { id } = useLocalSearchParams<{ id: string }>();
  const center = CENTERS.find((x) => x.id === id);

  if (!center) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: c.background }}>
        <Text style={{ color: c.muted }}>{t('noBookings', lang)}</Text>
      </View>
    );
  }
  const services = SERVICES.filter((s) => s.center_id === center.id);

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View>
        <Image source={{ uri: center.cover_url }} style={{ width: '100%', height: 240, backgroundColor: c.secondary }} resizeMode="cover" />
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          className="absolute items-center justify-center rounded-full"
          style={{ top: insets.top + 8, left: 16, width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.92)' }}
        >
          <Ionicons name="arrow-back" size={22} color="#1c1917" />
        </Pressable>
      </View>

      <View className="px-5 pt-5">
        <Text className="text-2xl font-extrabold leading-tight" style={{ color: c.text }}>
          {CENTER_NAME(center, lang)}
        </Text>
        <View className="mt-1 flex-row items-center" style={{ gap: 6 }}>
          <Ionicons name="star" size={14} color="#d97706" />
          <Text className="text-sm font-semibold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
            {center.rating} ({center.reviews})
          </Text>
          <Text className="text-sm" style={{ color: c.muted }}>
            · {center.address}
          </Text>
        </View>
        <Text className="mt-2 text-xs" style={{ color: c.muted }}>
          {t('hours', lang)} · 09:00 – {center.open_until} · {t('weekend', lang)}: {t('closed', lang)}
        </Text>

        <View className="mt-4 overflow-hidden rounded-2xl" style={{ height: 160 }}>
          <MapView
            style={{ flex: 1 }}
            initialRegion={{ latitude: center.latitude, longitude: center.longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
            scrollEnabled={false}
          >
            <Marker coordinate={{ latitude: center.latitude, longitude: center.longitude }} title={CENTER_NAME(center, lang)} />
          </MapView>
        </View>

        <View className="mt-4 flex-row" style={{ gap: 10 }}>
          <Pressable
            onPress={() => Linking.openURL(`tel:${center.phone.replace(/\s/g, '')}`)}
            accessibilityRole="button"
            className="flex-1 flex-row items-center justify-center rounded-full"
            style={{ minHeight: 48, backgroundColor: c.secondary, gap: 8 }}
          >
            <Ionicons name="call-outline" size={18} color={c.primary} />
            <Text className="text-sm font-bold" style={{ color: c.primary }}>
              {t('contact', lang)}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => Linking.openURL(`https://maps.google.com/?q=${center.latitude},${center.longitude}`)}
            accessibilityRole="button"
            className="flex-1 flex-row items-center justify-center rounded-full"
            style={{ minHeight: 48, backgroundColor: c.secondary, gap: 8 }}
          >
            <Ionicons name="navigate-outline" size={18} color={c.primary} />
            <Text className="text-sm font-bold" style={{ color: c.primary }}>
              {t('directions', lang)}
            </Text>
          </Pressable>
        </View>

        <Text className="mb-3 mt-6 text-lg font-bold" style={{ color: c.text }}>
          {t('services', lang)}
        </Text>
        {services.map((s) => (
          <Pressable
            key={s.id}
            onPress={() => router.push(`/service/${s.id}`)}
            accessibilityRole="button"
            className="mb-3 flex-row items-center rounded-2xl p-3"
            style={{ backgroundColor: c.card, gap: 12, minHeight: 72 }}
          >
            <Image source={{ uri: s.photo_url }} style={{ width: 60, height: 60, borderRadius: 14, backgroundColor: c.secondary }} />
            <View className="flex-1">
              <Text className="text-sm font-bold" style={{ color: c.text }} numberOfLines={2}>
                {SERVICE_NAME(s, lang)}
              </Text>
              <Text className="mt-1 text-xs" style={{ color: c.muted }}>
                {s.duration_min} {t('min', lang)}
              </Text>
            </View>
            <Text className="text-sm font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
              {formatDZD(s.price_dzd, lang)}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}