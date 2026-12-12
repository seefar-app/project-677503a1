import React, { useEffect, useState } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { CATEGORY_ICON, CENTERS, CENTER_NAME } from '@/constants/data';
import { t } from '@/constants/i18n';
import { LivingScore } from '@/components/shared/LivingScore';
import { Slot } from '@/types';

const CATS = ['hair', 'skin', 'nails', 'wax', 'bridal'];

export default function Home() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const { holdSlot, expireHolds } = useBookingStore();
  const [query, setQuery] = useState('');
  const center = CENTERS[0];

  useEffect(() => {
    const id = setInterval(expireHolds, 5000);
    return () => clearInterval(id);
  }, [expireHolds]);

  const pick = async (slot: Slot) => {
    router.push({ pathname: '/booking/slots', params: { date: slot.date, time: slot.time } });
  };

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      <View className="px-5" style={{ paddingTop: insets.top + 8 }}>
        <View className="flex-row items-center justify-between">
          <Pressable className="flex-row items-center" style={{ gap: 4, minHeight: 44 }} accessibilityRole="button">
            <Ionicons name="location-outline" size={16} color={c.primary} />
            <Text className="text-xs" style={{ color: c.muted }}>
              {t('deliverTo', lang)}
            </Text>
            <Text className="text-sm font-semibold" style={{ color: c.text }}>
              Hydra, Alger
            </Text>
            <Ionicons name="chevron-down" size={14} color={c.muted} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            accessibilityRole="button"
            accessibilityLabel={t('profile', lang)}
            className="items-center justify-center rounded-full"
            style={{ width: 44, height: 44, backgroundColor: c.card }}
          >
            <Ionicons name="notifications-outline" size={20} color={c.text} />
          </Pressable>
        </View>
        <View className="mt-2 flex-row items-center rounded-full px-4" style={{ minHeight: 48, backgroundColor: c.card, gap: 8 }}>
          <Ionicons name="search" size={18} color={c.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('search', lang)}
            placeholderTextColor={c.muted}
            accessibilityLabel={t('search', lang)}
            className="flex-1 text-sm"
            style={{ color: c.text, textAlign: lang === 'ar' ? 'right' : 'left' }}
            returnKeyType="search"
            onSubmitEditing={() => router.push('/(tabs)/services')}
          />
        </View>
      </View>

      <Pressable
        onPress={() => router.push(`/center/${center.id}`)}
        accessibilityRole="button"
        className="mx-5 mt-4 overflow-hidden rounded-2xl"
        style={{ height: 210 }}
      >
        <ImageBackground source={{ uri: center.cover_url }} style={{ flex: 1, backgroundColor: c.primary }} resizeMode="cover">
          <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(28,25,23,0.85)']} style={{ flex: 1, justifyContent: 'flex-end', padding: 16 }}>
            <Text className="text-3xl font-extrabold uppercase leading-tight text-white">{t('heroLine1', lang)}</Text>
            <Text className="text-3xl font-extrabold uppercase leading-tight" style={{ color: '#fdba74' }}>
              {t('heroLine2', lang)}
            </Text>
            <View className="mt-2 flex-row items-center justify-between">
              <View className="flex-row items-center" style={{ gap: 6 }}>
                <Ionicons name="star" size={14} color="#fbbf24" />
                <Text className="text-sm font-semibold text-white" style={{ fontVariant: ['tabular-nums'] }}>
                  {center.rating} · {CENTER_NAME(center, lang)}
                </Text>
              </View>
              <View className="rounded-full px-4 py-2" style={{ backgroundColor: c.primary }}>
                <Text className="text-sm font-bold text-white">{t('book', lang)}</Text>
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>
      </Pressable>

      <View className="mt-6">
        <LivingScore centerId={center.id} onPickSlot={pick} />
      </View>

      <Text className="mb-3 mt-8 px-5 text-lg font-bold" style={{ color: c.text }}>
        {t('categories', lang)}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
        {CATS.map((k) => (
          <Pressable
            key={k}
            onPress={() => router.push({ pathname: '/(tabs)/services', params: { cat: k } })}
            accessibilityRole="button"
            accessibilityLabel={t(k, lang)}
            className="items-center"
            style={{ width: 72, minHeight: 88 }}
          >
            <View className="items-center justify-center rounded-full" style={{ width: 56, height: 56, backgroundColor: c.secondary }}>
              <Ionicons name={CATEGORY_ICON[k] as keyof typeof Ionicons.glyphMap} size={24} color={c.primary} />
            </View>
            <Text className="mt-2 text-xs font-medium" style={{ color: c.text }}>
              {t(k, lang)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text className="mb-3 mt-8 px-5 text-lg font-bold" style={{ color: c.text }}>
        {t('popular', lang)}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}>
        {CENTERS.map((ctr) => (
          <Pressable
            key={ctr.id}
            onPress={() => router.push(`/center/${ctr.id}`)}
            accessibilityRole="button"
            className="overflow-hidden rounded-2xl"
            style={{ width: 240, backgroundColor: c.card }}
          >
            <Image source={{ uri: ctr.cover_url }} style={{ width: 240, height: 130, backgroundColor: c.secondary }} resizeMode="cover" />
            <View className="p-4">
              <Text className="text-base font-bold" style={{ color: c.text }} numberOfLines={1}>
                {CENTER_NAME(ctr, lang)}
              </Text>
              <Text className="mt-1 text-xs" style={{ color: c.muted }}>
                {ctr.commune}, {ctr.wilaya} · {ctr.distance_km} km
              </Text>
              <View className="mt-2 flex-row items-center" style={{ gap: 4 }}>
                <Ionicons name="star" size={13} color="#d97706" />
                <Text className="text-xs font-semibold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
                  {ctr.rating} ({ctr.reviews})
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <View className="mx-5 mt-8 flex-row items-center rounded-2xl p-4" style={{ backgroundColor: c.secondary, gap: 10 }}>
        <Ionicons name="shield-checkmark-outline" size={22} color={c.primary} />
        <Text className="flex-1 text-xs font-medium" style={{ color: c.text }}>
          {t('trust', lang)}
        </Text>
      </View>
    </ScrollView>
  );
}