import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME, STAFF } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';
import { Button } from '@/components/ui/Button';

export default function ServiceDetail() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const setSelectedService = useBookingStore((s) => s.setSelectedService);
  const { id } = useLocalSearchParams<{ id: string }>();
  const service = SERVICES.find((s) => s.id === id);

  if (!service) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: c.background }}>
        <Text style={{ color: c.muted }}>{t('noBookings', lang)}</Text>
      </View>
    );
  }
  const center = CENTERS.find((x) => x.id === service.center_id)!;
  const staff = STAFF.filter((s) => service.staff_ids.includes(s.id));
  const deposit = Math.round((service.price_dzd * service.deposit_percent) / 100);

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View>
          <Image source={{ uri: service.photo_url }} style={{ width: '100%', height: 300, backgroundColor: c.secondary }} resizeMode="cover" />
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
        <View className="-mt-6 rounded-t-3xl px-5 pb-6 pt-6" style={{ backgroundColor: c.background }}>
          <Text className="text-2xl font-extrabold leading-tight" style={{ color: c.text }}>
            {SERVICE_NAME(service, lang)}
          </Text>
          <Pressable onPress={() => router.push(`/center/${center.id}`)} className="mt-1 flex-row items-center" style={{ gap: 6, minHeight: 44 }}>
            <Ionicons name="location-outline" size={15} color={c.primary} />
            <Text className="text-sm font-medium" style={{ color: c.primary }}>
              {CENTER_NAME(center, lang)} · {center.commune}
            </Text>
          </Pressable>
          <View className="mt-2 flex-row" style={{ gap: 20 }}>
            <View>
              <Text className="text-xs" style={{ color: c.muted }}>
                {t('duration', lang)}
              </Text>
              <Text className="text-base font-bold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
                {service.duration_min} {t('min', lang)}
              </Text>
            </View>
            <View>
              <Text className="text-xs" style={{ color: c.muted }}>
                {t('deposit', lang)}
              </Text>
              <Text className="text-base font-bold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
                {formatDZD(deposit, lang)}
              </Text>
            </View>
          </View>
          <Text className="mt-4 text-sm leading-6" style={{ color: c.muted }}>
            {service.description_fr}
          </Text>
          <Text className="mb-3 mt-6 text-lg font-bold" style={{ color: c.text }}>
            {t('staff', lang)}
          </Text>
          <View className="flex-row flex-wrap" style={{ gap: 10 }}>
            {staff.map((s) => (
              <View key={s.id} className="flex-row items-center rounded-full px-3" style={{ minHeight: 44, backgroundColor: c.card, gap: 8 }}>
                <View className="items-center justify-center rounded-full" style={{ width: 28, height: 28, backgroundColor: c.secondary }}>
                  <Text className="text-xs font-bold" style={{ color: c.primary }}>
                    {s.display_name[0]}
                  </Text>
                </View>
                <Text className="text-sm font-medium" style={{ color: c.text }}>
                  {s.display_name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center px-5 pt-3"
        style={{ backgroundColor: c.card, borderTopWidth: 1, borderTopColor: c.border, paddingBottom: insets.bottom + 12, gap: 14 }}
      >
        <View>
          <Text className="text-xs" style={{ color: c.muted }}>
            {t('total', lang)}
          </Text>
          <Text className="text-xl font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
            {formatDZD(service.price_dzd, lang)}
          </Text>
        </View>
        <View className="flex-1">
          <Button
            title={t('book', lang)}
            onPress={() => {
              setSelectedService(service.id);
              router.push('/booking/slots');
            }}
          />
        </View>
      </View>
    </View>
  );
}