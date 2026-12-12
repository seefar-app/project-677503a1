import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { SLOT_TIMES, toKey, useBookingStore } from '@/store/useBookingStore';
import { SERVICES, SERVICE_NAME, STAFF } from '@/constants/data';
import { t } from '@/constants/i18n';
import { Badge } from '@/components/ui/Badge';
import { statusLabel } from '@/app/(tabs)/bookings';

const CENTER_ID = 'c1';

export default function OwnerAgenda() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const user = useAuthStore((s) => s.user);
  const { slots, bookings, setStatus } = useBookingStore();
  const today = toKey(new Date());
  const staff = STAFF.filter((s) => s.center_id === CENTER_ID);
  const [openId, setOpenId] = useState<string | null>(null);

  const bookingAt = (staffId: string, time: string) =>
    bookings.find((b) => b.center_id === CENTER_ID && b.staff_id === staffId && b.date === today && b.time === time && !b.status.startsWith('cancelled'));

  return (
    <ScrollView
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 40, paddingHorizontal: 20 }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-xs font-medium uppercase" style={{ color: c.muted, letterSpacing: 1 }}>
            {user?.center_name ?? 'Institut Yasmine'}
          </Text>
          <Text className="text-3xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
            {t('agenda', lang)}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/(owner)/services')}
          accessibilityRole="button"
          accessibilityLabel={t('myServices', lang)}
          className="items-center justify-center rounded-full"
          style={{ width: 44, height: 44, backgroundColor: c.secondary }}
        >
          <Ionicons name="cut-outline" size={20} color={c.primary} />
        </Pressable>
      </View>

      <View className="mt-5 flex-row" style={{ gap: 8 }}>
        <View style={{ width: 52 }} />
        {staff.map((s) => (
          <View key={s.id} className="flex-1 items-center rounded-xl py-2" style={{ backgroundColor: c.secondary }}>
            <Text className="text-xs font-bold" style={{ color: c.primary }} numberOfLines={1}>
              {s.display_name}
            </Text>
          </View>
        ))}
      </View>

      {SLOT_TIMES.map((time) => (
        <View key={time} className="mt-2 flex-row items-stretch" style={{ gap: 8 }}>
          <View style={{ width: 52, justifyContent: 'center' }}>
            <Text className="text-xs font-semibold" style={{ color: c.muted, fontVariant: ['tabular-nums'] }}>
              {time}
            </Text>
          </View>
          {staff.map((s) => {
            const b = bookingAt(s.id, time);
            const slot = slots.find((x) => x.date === today && x.time === time && x.staff_id === s.id);
            const free = slot?.status === 'free';
            const open = b && openId === b.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => b && setOpenId(open ? null : b.id)}
                accessibilityRole="button"
                accessibilityLabel={`${s.display_name} ${time}`}
                className="flex-1 justify-center rounded-xl px-2 py-2"
                style={{
                  minHeight: 52,
                  backgroundColor: b ? c.primary : free ? c.card : 'transparent',
                  borderWidth: 1,
                  borderStyle: b || free ? 'solid' : 'dashed',
                  borderColor: b ? c.primary : c.border,
                  opacity: !b && !free ? 0.55 : 1,
                }}
              >
                {b ? (
                  <Text className="text-[11px] font-bold text-white" numberOfLines={2}>
                    {b.customer_name}
                  </Text>
                ) : (
                  <Text className="text-[11px]" style={{ color: free ? c.success : c.muted }}>
                    {free ? t('free', lang) : t('booked', lang)}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}

      {bookings
        .filter((b) => b.id === openId)
        .map((b) => {
          const s = SERVICES.find((x) => x.id === b.service_id)!;
          return (
            <View key={b.id} className="mt-5 rounded-2xl p-4" style={{ backgroundColor: c.card }}>
              <View className="flex-row items-center justify-between">
                <Text className="flex-1 text-base font-bold" style={{ color: c.text }}>
                  {b.customer_name} · {b.time}
                </Text>
                <Badge label={statusLabel(b, lang)} tone="primary" />
              </View>
              <Text className="mt-1 text-sm" style={{ color: c.muted }}>
                {SERVICE_NAME(s, lang)}
              </Text>
              <View className="mt-3 flex-row" style={{ gap: 8 }}>
                <Pressable
                  onPress={() => setStatus(b.id, 'arrived')}
                  accessibilityRole="button"
                  className="flex-1 items-center justify-center rounded-full"
                  style={{ minHeight: 44, backgroundColor: c.secondary }}
                >
                  <Text className="text-sm font-bold" style={{ color: c.primary }}>
                    {t('markArrived', lang)}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setStatus(b.id, 'completed')}
                  accessibilityRole="button"
                  className="flex-1 items-center justify-center rounded-full"
                  style={{ minHeight: 44, backgroundColor: c.primary }}
                >
                  <Text className="text-sm font-bold text-white">{t('markDone', lang)}</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
    </ScrollView>
  );
}