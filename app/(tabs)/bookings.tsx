import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';
import { Badge } from '@/components/ui/Badge';
import { SlotDots } from '@/components/shared/LivingScore';
import { Booking } from '@/types';

type Tab = 'upcoming' | 'past' | 'cancelled';

const statusTone = (b: Booking) =>
  b.status.startsWith('cancelled') ? 'error' : b.status === 'completed' ? 'neutral' : b.status === 'pending_payment' ? 'warning' : 'success';

export const statusLabel = (b: Booking, lang: 'ar' | 'fr') =>
  b.status.startsWith('cancelled')
    ? t('statusCancelled', lang)
    : b.status === 'completed'
    ? t('statusCompleted', lang)
    : b.status === 'pending_payment'
    ? t('statusPending', lang)
    : b.status === 'arrived'
    ? t('statusArrived', lang)
    : b.status === 'in_progress'
    ? t('statusProgress', lang)
    : t('statusConfirmed', lang);

export default function BookingsTab() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const bookings = useBookingStore((s) => s.bookings);
  const [tab, setTab] = useState<Tab>('upcoming');

  const list = bookings.filter((b) =>
    tab === 'cancelled' ? b.status.startsWith('cancelled') : tab === 'past' ? b.status === 'completed' : !b.status.startsWith('cancelled') && b.status !== 'completed'
  );

  return (
    <ScrollView
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 40, paddingHorizontal: 20 }}
    >
      <Text className="text-3xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
        {t('bookings', lang)}
      </Text>
      <View className="my-4 flex-row" style={{ gap: 8 }}>
        {(['upcoming', 'past', 'cancelled'] as Tab[]).map((k) => (
          <Pressable
            key={k}
            onPress={() => setTab(k)}
            accessibilityRole="button"
            accessibilityState={{ selected: tab === k }}
            className="flex-1 items-center justify-center rounded-full"
            style={{ minHeight: 44, backgroundColor: tab === k ? c.primary : c.card, borderWidth: 1, borderColor: tab === k ? c.primary : c.border }}
          >
            <Text className="text-sm font-semibold" style={{ color: tab === k ? '#fff' : c.text }}>
              {t(k, lang)}
            </Text>
          </Pressable>
        ))}
      </View>

      {list.length === 0 ? (
        <View className="items-center py-16">
          <Ionicons name="calendar-outline" size={40} color={c.muted} />
          <Text className="mt-3 text-sm" style={{ color: c.muted }}>
            {t('noBookings', lang)}
          </Text>
        </View>
      ) : (
        list.map((b) => {
          const s = SERVICES.find((x) => x.id === b.service_id)!;
          const ctr = CENTERS.find((x) => x.id === b.center_id)!;
          return (
            <Pressable
              key={b.id}
              onPress={() => router.push(`/booking/${b.id}`)}
              accessibilityRole="button"
              className="mb-3 rounded-2xl p-4"
              style={{ backgroundColor: c.card, minHeight: 56 }}
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-base font-bold" style={{ color: c.text }}>
                    {SERVICE_NAME(s, lang)}
                  </Text>
                  <Text className="mt-1 text-xs" style={{ color: c.muted }}>
                    {CENTER_NAME(ctr, lang)}
                  </Text>
                </View>
                <Badge label={statusLabel(b, lang)} tone={statusTone(b) as 'success'} />
              </View>
              <View className="mt-3 flex-row items-center justify-between">
                <Text className="text-sm font-semibold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
                  {b.date} · {b.time}
                </Text>
                <SlotDots date={b.date} time={b.time} staffId={b.staff_id} centerId={b.center_id} />
              </View>
              <Text className="mt-2 text-sm font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
                {formatDZD(b.total_dzd, lang)}
              </Text>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}