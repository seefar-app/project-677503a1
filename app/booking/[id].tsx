import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME, STAFF } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { statusLabel } from '@/app/(tabs)/bookings';

const FLOW = ['confirmed', 'arrived', 'in_progress', 'completed'] as const;

export default function BookingDetail() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, cancelBooking, setStatus } = useBookingStore();
  const [busy, setBusy] = useState(false);
  const b = bookings.find((x) => x.id === id);

  if (!b) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: c.background }}>
        <Text style={{ color: c.muted }}>{t('noBookings', lang)}</Text>
      </View>
    );
  }
  const service = SERVICES.find((s) => s.id === b.service_id)!;
  const center = CENTERS.find((x) => x.id === b.center_id)!;
  const staff = STAFF.find((x) => x.id === b.staff_id);
  const cancelled = b.status.startsWith('cancelled');
  const stepIndex = FLOW.indexOf(b.status as (typeof FLOW)[number]);

  const doCancel = async () => {
    setBusy(true);
    await cancelBooking(b.id, 'customer');
    setBusy(false);
  };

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
        <Text className="flex-1 text-xl font-bold" style={{ color: c.text }} numberOfLines={1}>
          {SERVICE_NAME(service, lang)}
        </Text>
        <Badge label={statusLabel(b, lang)} tone={cancelled ? 'error' : 'success'} />
      </View>

      <View className="mt-5 rounded-2xl p-4" style={{ backgroundColor: c.card }}>
        <Text className="text-base font-bold" style={{ color: c.text }}>
          {CENTER_NAME(center, lang)}
        </Text>
        <Text className="mt-1 text-xs" style={{ color: c.muted }}>
          {center.address}
        </Text>
        <View className="mt-3 flex-row justify-between">
          <Text className="text-sm font-semibold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
            {b.date} · {b.time}
          </Text>
          <Text className="text-sm font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
            {formatDZD(b.total_dzd, lang)}
          </Text>
        </View>
        <Text className="mt-2 text-xs" style={{ color: c.muted }}>
          {staff?.display_name} · {t('code', lang)}: {b.code}
        </Text>
      </View>

      {!cancelled && (
        <View className="mt-4 rounded-2xl p-4" style={{ backgroundColor: c.card }}>
          {FLOW.map((step, i) => {
            const done = i <= stepIndex;
            return (
              <View key={step} className="flex-row items-center py-2" style={{ gap: 12 }}>
                <View
                  className="items-center justify-center rounded-full"
                  style={{ width: 24, height: 24, backgroundColor: done ? c.primary : c.border }}
                >
                  {done && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Text className="text-sm font-medium" style={{ color: done ? c.text : c.muted }}>
                  {statusLabel({ ...b, status: step }, lang)}
                </Text>
              </View>
            );
          })}
        </View>
      )}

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
      </View>

      {!cancelled && b.status !== 'completed' && (
        <View className="mt-6" style={{ gap: 10 }}>
          <Button title={t('cancelBooking', lang)} variant="destructive" onPress={doCancel} loading={busy} />
          <Text className="text-center text-xs" style={{ color: c.muted }}>
            {center.cancellation_window_hours} h
          </Text>
        </View>
      )}
    </ScrollView>
  );
}