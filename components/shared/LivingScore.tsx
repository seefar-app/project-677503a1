import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  Text,
  UIManager,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { buildDays, isWeekend, SLOT_TIMES, toKey, useBookingStore } from '@/store/useBookingStore';
import { STAFF } from '@/constants/data';
import { t, weekdayLabel } from '@/constants/i18n';
import { Slot } from '@/types';
import { ZelligeMark } from './ZelligeMark';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface Props {
  centerId: string;
  staffId?: string | 'any';
  serviceId?: string | null;
  compact?: boolean;
  onPickSlot?: (slot: Slot) => void;
  selectedSlotId?: string | null;
}

// Living score: a strip of dates on top, a tile grid below. Selecting a date re-renders the grid.
export function LivingScore({ centerId, staffId = 'any', compact, onPickSlot, selectedSlotId }: Props) {
  const c = useTheme();
  const lang = useAuthStore((s) => s.language);
  const slots = useBookingStore((s) => s.slots);
  const days = useMemo(() => buildDays(14), []);
  const [index, setIndex] = useState(() => Math.max(0, days.findIndex((d) => !isWeekend(d))));
  const [reduceMotion, setReduceMotion] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;
  const stripRef = useRef<ScrollView>(null);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  const centerStaff = useMemo(() => STAFF.filter((s) => s.center_id === centerId), [centerId]);
  const staffIds = staffId === 'any' ? centerStaff.map((s) => s.id) : [staffId];

  const select = (i: number) => {
    if (i < 0 || i >= days.length) return;
    Haptics.selectionAsync().catch(() => {});
    if (!reduceMotion) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      fade.setValue(0.35);
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    }
    setIndex(i);
    stripRef.current?.scrollTo({ x: Math.max(0, i * 64 - 120), animated: !reduceMotion });
  };

  const dayKey = toKey(days[index]);
  const timeState = (time: string): { status: 'free' | 'held' | 'booked'; slot?: Slot } => {
    const forTime = slots.filter((s) => s.date === dayKey && s.time === time && staffIds.includes(s.staff_id));
    const free = forTime.find((s) => s.status === 'free');
    if (free) return { status: 'free', slot: free };
    if (forTime.some((s) => s.status === 'held')) return { status: 'held' };
    return { status: 'booked' };
  };

  const freeCountFor = (d: Date) =>
    SLOT_TIMES.filter((time) =>
      slots.some((s) => s.date === toKey(d) && s.time === time && staffIds.includes(s.staff_id) && s.status === 'free')
    ).length;

  const freeToday = freeCountFor(days[index]);

  return (
    <View>
      <View className="flex-row items-end justify-between px-5">
        <View className="flex-1">
          <Text className="text-xs font-medium uppercase" style={{ color: c.muted, letterSpacing: 1 }}>
            {t('carnet', lang)}
          </Text>
          <Text
            className="mt-1 text-5xl font-extrabold"
            style={{ color: c.primary, fontVariant: ['tabular-nums'] }}
            accessibilityLiveRegion="polite"
          >
            {freeToday}
          </Text>
          <Text className="text-sm font-medium" style={{ color: c.text }}>
            {t('freeCount', lang)} · {days[index].getDate()} {weekdayLabel(days[index], lang)}
          </Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable
            onPress={() => select(index - 1)}
            accessibilityRole="button"
            accessibilityLabel="Jour précédent"
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: c.secondary, opacity: index === 0 ? 0.4 : 1 }}
          >
            <Ionicons name="chevron-back" size={20} color={c.primary} />
          </Pressable>
          <Pressable
            onPress={() => select(index + 1)}
            accessibilityRole="button"
            accessibilityLabel="Jour suivant"
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: c.secondary, opacity: index === days.length - 1 ? 0.4 : 1 }}
          >
            <Ionicons name="chevron-forward" size={20} color={c.primary} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={stripRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingVertical: 14 }}
      >
        {days.map((d, i) => {
          const active = i === index;
          const weekend = isWeekend(d);
          const n = freeCountFor(d);
          return (
            <Pressable
              key={toKey(d)}
              onPress={() => select(i)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${weekdayLabel(d, lang)} ${d.getDate()}, ${n} ${t('freeCount', lang)}`}
              className="items-center rounded-2xl px-3 py-2"
              style={{
                width: 56,
                minHeight: 72,
                backgroundColor: active ? c.primary : c.card,
                borderWidth: active ? 0 : 1,
                borderColor: c.border,
              }}
            >
              <Text className="text-xs font-medium" style={{ color: active ? '#fff' : c.muted }}>
                {weekdayLabel(d, lang)}
              </Text>
              <Text className="text-lg font-bold" style={{ color: active ? '#fff' : c.text, fontVariant: ['tabular-nums'] }}>
                {d.getDate()}
              </Text>
              <Text
                className="text-[10px] font-semibold"
                style={{ color: active ? '#fff' : weekend ? c.muted : c.success, fontVariant: ['tabular-nums'] }}
              >
                {weekend && n === 0 ? t('closed', lang) : n}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Animated.View style={{ opacity: fade, paddingHorizontal: 20 }}>
        <View className="flex-row flex-wrap" style={{ gap: 8 }}>
          {SLOT_TIMES.map((time) => {
            const st = timeState(time);
            const selected = !!st.slot && st.slot.id === selectedSlotId;
            const free = st.status === 'free';
            const held = st.status === 'held';
            const tint = selected ? '#ffffff' : free ? c.primary : held ? c.warning : c.muted;
            return (
              <Pressable
                key={time}
                disabled={!free}
                onPress={() => st.slot && onPickSlot?.(st.slot)}
                accessibilityRole="button"
                accessibilityState={{ disabled: !free, selected }}
                accessibilityLabel={`${time}, ${t(free ? 'free' : held ? 'held' : 'booked', lang)}`}
                className="items-center justify-center rounded-2xl"
                style={{
                  width: compact ? '30.5%' : '30.5%',
                  minHeight: 76,
                  backgroundColor: selected ? c.primary : free ? c.card : 'transparent',
                  borderWidth: 1,
                  borderColor: selected ? c.primary : free ? c.border : c.border,
                  borderStyle: free ? 'solid' : 'dashed',
                  opacity: free ? 1 : 0.65,
                }}
              >
                <ZelligeMark size={26} color={tint} filled={selected || held} />
                <Text className="mt-1 text-sm font-bold" style={{ color: selected ? '#fff' : c.text, fontVariant: ['tabular-nums'] }}>
                  {time}
                </Text>
                <Text className="text-[10px] font-medium" style={{ color: selected ? '#fff' : tint }}>
                  {t(free ? 'free' : held ? 'held' : 'booked', lang)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
}

export function SlotDots({ date, time, staffId, centerId }: { date: string; time: string; staffId: string; centerId: string }) {
  const c = useTheme();
  const slots = useBookingStore((s) => s.slots).filter(
    (s) => s.date === date && s.staff_id === staffId && centerId.length > 0
  );
  return (
    <View className="flex-row" style={{ gap: 3 }}>
      {SLOT_TIMES.map((tm) => {
        const s = slots.find((x) => x.time === tm);
        const mine = tm === time;
        return (
          <View
            key={tm}
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              backgroundColor: mine ? c.primary : s?.status === 'free' ? c.border : c.muted,
              opacity: mine ? 1 : 0.6,
            }}
          />
        );
      })}
    </View>
  );
}