import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { SERVICES, SERVICE_NAME } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';
import { Badge } from '@/components/ui/Badge';

export default function OwnerServices() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const mine = SERVICES.filter((s) => s.center_id === 'c1');

  return (
    <ScrollView
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, paddingHorizontal: 20 }}
    >
      <View className="flex-row items-center" style={{ gap: 12 }}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Retour"
          className="items-center justify-center rounded-full"
          style={{ width: 44, height: 44, backgroundColor: c.card }}
        >
          <Ionicons name="arrow-back" size={22} color={c.text} />
        </Pressable>
        <Text className="flex-1 text-2xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
          {t('myServices', lang)}
        </Text>
      </View>

      <View className="mt-5">
        {mine.map((s) => (
          <View key={s.id} className="mb-3 flex-row items-center rounded-2xl p-3" style={{ backgroundColor: c.card, gap: 12, minHeight: 80 }}>
            <Image source={{ uri: s.photo_url }} style={{ width: 64, height: 64, borderRadius: 14, backgroundColor: c.secondary }} />
            <View className="flex-1">
              <Text className="text-sm font-bold" style={{ color: c.text }} numberOfLines={2}>
                {SERVICE_NAME(s, lang)}
              </Text>
              <Text className="mt-1 text-xs" style={{ color: c.muted, fontVariant: ['tabular-nums'] }}>
                {s.duration_min} {t('min', lang)} · {s.deposit_percent}% {t('deposit', lang)}
              </Text>
              <View className="mt-2">
                <Badge label={t(s.category, lang)} tone="primary" />
              </View>
            </View>
            <Text className="text-sm font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
              {formatDZD(s.price_dzd, lang)}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}