import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { CENTERS, CENTER_NAME, SERVICES, SERVICE_NAME, STAFF } from '@/constants/data';
import { formatDZD, t } from '@/constants/i18n';
import { Button } from '@/components/ui/Button';
import { PaymentMethod } from '@/types';

export default function Confirm() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const user = useAuthStore((s) => s.user);
  const { draft, confirmBooking, releaseHold, bookingError } = useBookingStore();
  const [method, setMethod] = useState<PaymentMethod>('satim_card');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (!draft) return;
    const tick = () => setLeft(Math.max(0, draft.held_until - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [draft]);

  useEffect(() => {
    if (draft && left === 0 && draft.held_until < Date.now()) {
      releaseHold().then(() => router.replace('/booking/slots'));
    }
  }, [left, draft, releaseHold, router]);

  if (!draft) {
    return (
      <View className="flex-1 items-center justify-center px-8" style={{ backgroundColor: c.background }}>
        <Text className="mb-4 text-center text-sm" style={{ color: c.muted }}>
          {t('noBookings', lang)}
        </Text>
        <Button title={t('book', lang)} onPress={() => router.replace('/booking/slots')} />
      </View>
    );
  }

  const service = SERVICES.find((s) => s.id === draft.service_id)!;
  const center = CENTERS.find((x) => x.id === draft.center_id)!;
  const staff = STAFF.find((x) => x.id === draft.staff_id)!;
  const deposit = Math.round((service.price_dzd * service.deposit_percent) / 100);
  const mm = String(Math.floor(left / 60000)).padStart(2, '0');
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');

  const pay = async () => {
    if (!user) return;
    setBusy(true);
    const b = await confirmBooking({ customer_id: user.id, customer_name: user.full_name, method });
    setBusy(false);
    if (b) router.replace('/booking/success');
  };

  const rows: [string, string][] = [
    [t('services', lang), SERVICE_NAME(service, lang)],
    [t('staff', lang), staff.display_name],
    ['Date', `${draft.date} · ${draft.time}`],
    [t('duration', lang), `${service.duration_min} ${t('min', lang)}`],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 130, paddingHorizontal: 20 }}>
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <Pressable
            onPress={() => releaseHold().then(() => router.back())}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            className="items-center justify-center rounded-full"
            style={{ width: 44, height: 44, backgroundColor: c.card }}
          >
            <Ionicons name="arrow-back" size={22} color={c.text} />
          </Pressable>
          <Text className="flex-1 text-2xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
            {t('confirm', lang)}
          </Text>
        </View>

        <View className="mt-5 flex-row items-center rounded-2xl p-4" style={{ backgroundColor: c.secondary, gap: 10 }}>
          <Ionicons name="time-outline" size={22} color={c.primary} />
          <Text className="flex-1 text-sm font-medium" style={{ color: c.text }}>
            {t('holdLeft', lang)}
          </Text>
          <Text className="text-xl font-extrabold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }} accessibilityLiveRegion="polite">
            {mm}:{ss}
          </Text>
        </View>

        <View className="mt-4 rounded-2xl p-4" style={{ backgroundColor: c.card }}>
          <Text className="mb-2 text-base font-bold" style={{ color: c.text }}>
            {CENTER_NAME(center, lang)}
          </Text>
          {rows.map(([k, v]) => (
            <View key={k} className="flex-row justify-between py-2">
              <Text className="text-sm" style={{ color: c.muted }}>
                {k}
              </Text>
              <Text className="text-sm font-semibold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
                {v}
              </Text>
            </View>
          ))}
          <View className="my-2" style={{ height: 1, backgroundColor: c.border }} />
          <View className="flex-row justify-between py-1">
            <Text className="text-sm" style={{ color: c.muted }}>
              {t('total', lang)}
            </Text>
            <Text className="text-base font-extrabold" style={{ color: c.text, fontVariant: ['tabular-nums'] }}>
              {formatDZD(service.price_dzd, lang)}
            </Text>
          </View>
          <View className="flex-row justify-between py-1">
            <Text className="text-sm" style={{ color: c.muted }}>
              {t('deposit', lang)} ({service.deposit_percent}%)
            </Text>
            <Text className="text-sm font-bold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
              {formatDZD(deposit, lang)}
            </Text>
          </View>
        </View>

        <View className="mt-4" style={{ gap: 10 }}>
          {([
            { k: 'satim_card' as PaymentMethod, label: t('payCard', lang), icon: 'card-outline' as const },
            { k: 'cash_at_center' as PaymentMethod, label: t('payCash', lang), icon: 'cash-outline' as const },
          ]).map((o) => {
            const on = method === o.k;
            return (
              <Pressable
                key={o.k}
                onPress={() => setMethod(o.k)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                className="flex-row items-center rounded-2xl px-4"
                style={{ minHeight: 60, backgroundColor: c.card, borderWidth: 2, borderColor: on ? c.primary : 'transparent', gap: 12 }}
              >
                <Ionicons name={o.icon} size={22} color={on ? c.primary : c.muted} />
                <Text className="flex-1 text-base font-semibold" style={{ color: c.text }}>
                  {o.label}
                </Text>
                {on && <Ionicons name="checkmark-circle" size={22} color={c.primary} />}
              </Pressable>
            );
          })}
        </View>

        <View className="mt-4 flex-row items-center" style={{ gap: 8 }}>
          <Ionicons name="shield-checkmark-outline" size={18} color={c.success} />
          <Text className="flex-1 text-xs" style={{ color: c.muted }}>
            {t('trust', lang)}
          </Text>
        </View>
        {bookingError === 'hold_expired' && (
          <Text className="mt-3 text-sm font-medium" style={{ color: c.error }}>
            {t('held', lang)}
          </Text>
        )}
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 px-5 pt-3"
        style={{ backgroundColor: c.card, borderTopWidth: 1, borderTopColor: c.border, paddingBottom: insets.bottom + 12 }}
      >
        <Button
          title={`${t('confirm', lang)} · ${method === 'satim_card' ? formatDZD(deposit, lang) : formatDZD(0, lang)}`}
          onPress={pay}
          loading={busy}
        />
      </View>
    </View>
  );
}