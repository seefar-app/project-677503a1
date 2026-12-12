import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';

const CATS = ['all', 'hair', 'skin', 'nails', 'wax', 'bridal'];

export default function ServicesTab() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const params = useLocalSearchParams<{ cat?: string }>();
  const [cat, setCat] = useState<string>(params.cat && CATS.includes(params.cat) ? params.cat : 'all');
  const [q, setQ] = useState('');

  const list = useMemo(
    () =>
      SERVICES.filter((s) => (cat === 'all' ? true : s.category === cat)).filter((s) =>
        q.trim() ? (s.name_fr + s.name_ar).toLowerCase().includes(q.trim().toLowerCase()) : true
      ),
    [cat, q]
  );

  return (
    <ScrollView
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 40, paddingHorizontal: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <Text className="text-3xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
        {t('services', lang)}
      </Text>
      <View className="mt-4 flex-row items-center rounded-full px-4" style={{ minHeight: 48, backgroundColor: c.card, gap: 8 }}>
        <Ionicons name="search" size={18} color={c.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder={t('search', lang)}
          placeholderTextColor={c.muted}
          accessibilityLabel={t('search', lang)}
          className="flex-1 text-sm"
          style={{ color: c.text, textAlign: lang === 'ar' ? 'right' : 'left' }}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 14 }}>
        {CATS.map((k) => {
          const on = cat === k;
          return (
            <Pressable
              key={k}
              onPress={() => setCat(k)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              className="items-center justify-center rounded-full px-4"
              style={{ minHeight: 44, backgroundColor: on ? c.primary : c.card, borderWidth: 1, borderColor: on ? c.primary : c.border }}
            >
              <Text className="text-sm font-semibold" style={{ color: on ? '#fff' : c.text }}>
                {t(k, lang)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {list.length === 0 ? (
        <View className="items-center py-16">
          <Ionicons name="search-outline" size={40} color={c.muted} />
          <Text className="mt-3 text-sm" style={{ color: c.muted }}>
            {t('noBookings', lang)}
          </Text>
        </View>
      ) : (
        <View className="flex-row flex-wrap justify-between" style={{ rowGap: 14 }}>
          {list.map((s) => {
            const ctr = CENTERS.find((x) => x.id === s.center_id)!;
            return (
              <Pressable
                key={s.id}
                onPress={() => router.push(`/service/${s.id}`)}
                accessibilityRole="button"
                className="overflow-hidden rounded-2xl"
                style={{ width: '48%', backgroundColor: c.card }}
              >
                <Image source={{ uri: s.photo_url }} style={{ width: '100%', height: 120, backgroundColor: c.secondary }} resizeMode="cover" />
                <View className="p-3">
                  <Text className="text-sm font-bold" style={{ color: c.text }} numberOfLines={2}>
                    {SERVICE_NAME(s, lang)}
                  </Text>
                  <Text className="mt-1 text-xs" style={{ color: c.muted }} numberOfLines={1}>
                    {CENTER_NAME(ctr, lang)} · {s.duration_min} {t('min', lang)}
                  </Text>
                  <View className="mt-2 flex-row items-center justify-between">
                    <Text className="text-sm font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
                      {formatDZD(s.price_dzd, lang)}
                    </Text>
                    <View className="items-center justify-center rounded-full" style={{ width: 32, height: 32, backgroundColor: c.primary }}>
                      <Ionicons name="add" size={18} color="#fff" />
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}