import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { useBookingStore } from '@/store/useBookingStore';
import { t } from '@/constants/i18n';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home-outline',
  services: 'sparkles-outline',
  bookings: 'calendar-outline',
  profile: 'person-outline',
};

export default function TabsLayout() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const lang = useAuthStore((s) => s.language);
  const pending = useBookingStore((s) => s.bookings.filter((b) => b.status === 'confirmed').length);

  const labelFor = (name: string) =>
    name === 'index' ? t('home', lang) : name === 'services' ? t('services', lang) : name === 'bookings' ? t('bookings', lang) : t('profile', lang);

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => {
        const routes = props.state.routes;
        const left = routes.slice(0, 2);
        const right = routes.slice(2);
        const renderTab = (route: (typeof routes)[number]) => {
          const idx = routes.findIndex((r) => r.key === route.key);
          const focused = props.state.index === idx;
          return (
            <Pressable
              key={route.key}
              onPress={() => props.navigation.navigate(route.name)}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={labelFor(route.name)}
              className="flex-1 items-center justify-center"
              style={{ minHeight: 56 }}
            >
              <Ionicons name={ICONS[route.name] ?? 'ellipse-outline'} size={22} color={focused ? c.primary : c.muted} />
              <Text className="mt-1 text-[11px] font-medium" style={{ color: focused ? c.primary : c.muted }}>
                {labelFor(route.name)}
              </Text>
            </Pressable>
          );
        };
        return (
          <View
            style={{
              backgroundColor: c.card,
              borderTopWidth: 1,
              borderTopColor: c.border,
              paddingBottom: insets.bottom,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            {left.map(renderTab)}
            <View style={{ width: 72, alignItems: 'center' }}>
              <Pressable
                onPress={() => router.push('/booking/slots')}
                accessibilityRole="button"
                accessibilityLabel={t('book', lang)}
                className="items-center justify-center rounded-full"
                style={{
                  width: 56,
                  height: 56,
                  marginTop: -24,
                  backgroundColor: c.primary,
                  shadowColor: '#000',
                  shadowOpacity: 0.2,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 3 },
                  elevation: 6,
                }}
              >
                <Ionicons name="calendar" size={24} color="#fff" />
                {pending > 0 && (
                  <View
                    className="absolute items-center justify-center rounded-full"
                    style={{ top: -2, right: -2, minWidth: 20, height: 20, backgroundColor: c.accent, paddingHorizontal: 4 }}
                  >
                    <Text className="text-[11px] font-bold text-white">{pending}</Text>
                  </View>
                )}
              </Pressable>
            </View>
            {right.map(renderTab)}
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="services" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}