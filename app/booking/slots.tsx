import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME, STAFF } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';
import { LivingScore } from '@/components/shared/LivingScore';
import { Button } from '@/components/ui/Button';
import { Slot } from '@/types';

export default function SlotsScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const { selectedServiceId, holdSlot, bookingError } = useBookingStore();
  const params = useLocalSearchParams<{ date?: string; time?: string }>();
  const service = useMemo(
    () => SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0],
    [selectedServiceId]
  );
  const center = CENTERS.find((x) => x.id === service.center_id)!;
  const staffList = STAFF.filter((s) => service.staff_ids.includes(s.id));
  const [staffId, setStaffId] = useState<string>('any');
  const [slot, setSlot] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSlot(null);
  }, [staffId]);

  const next = async () => {
    if (!slot) return;
    setBusy(true);
    const ok = await holdSlot(slot, service);
    setBusy(false);
    if (ok) router.push('/booking/confirm');
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center px-5" style={{ gap: 12 }}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            className="items-center justify-center rounded-full"
            style={{ width: 44, height: 44, backgroundColor: c.card }}
          >
            <Ionicons name="arrow-back" size={22} color={c.text} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-lg font-bold" style={{ color: c.text }} numberOfLines={1}>
              {SERVICE_NAME(service, lang)}
            </Text>
            <Text className="text-xs" style={{ color: c.muted }}>
              {CENTER_NAME(center, lang)} · {service.duration_min} {t('min', lang)}
            </Text>
          </View>
        </View>

        <Text className="mb-2 mt-5 px-5 text-xs font-medium uppercase" style={{ color: c.muted, letterSpacing: 1 }}>
          {t('staff', lang)}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {[{ id: 'any', display_name: t('anyStaff', lang) }, ...staffList].map((s) => {
            const on = staffId === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setStaffId(s.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                className="items-center justify-center rounded-full px-4"
                style={{ minHeight: 44, backgroundColor: on ? c.primary : c.card, borderWidth: 1, borderColor: on ? c.primary : c.border }}
              >
                <Text className="text-sm font-semibold" style={{ color: on ? '#fff' : c.text }}>
                  {s.display_name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="mt-5">
          <LivingScore
            centerId={center.id}
            staffId={staffId === 'any' ? 'any' : staffId}
            serviceId={service.id}
            selectedSlotId={slot?.id ?? null}
            onPickSlot={setSlot}
          />
        </View>
        {bookingError === 'slot_taken' && (
          <Text className="mt-4 px-5 text-sm font-medium" style={{ color: c.error }}>
            {t('booked', lang)}
          </Text>
        )}
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center px-5 pt-3"
        style={{ backgroundColor: c.card, borderTopWidth: 1, borderTopColor: c.border, paddingBottom: insets.bottom + 12, gap: 14 }}
      >
        <View>
          <Text className="text-xs" style={{ color: c.muted }}>
            {slot ? `${slot.date} · ${slot.time}` : t('pickSlot', lang)}
          </Text>
          <Text className="text-xl font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
            {formatDZD(service.price_dzd, lang)}
          </Text>
        </View>
        <View className="flex-1">
          <Button title={t('continue', lang)} onPress={next} disabled={!slot} loading={busy} />
        </View>
      </View>
    </View>
  );
}