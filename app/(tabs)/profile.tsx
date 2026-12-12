import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';
import { t } from '@/constants/i18n';
import { Button } from '@/components/ui/Button';

export default function ProfileTab() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, language, setLanguage, logout, isSubmitting } = useAuthStore();
  const initials = (user?.full_name ?? '?')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');

  const doLogout = async () => {
    await logout();
    router.replace('/(auth)/onboarding');
  };

  return (
    <ScrollView
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 40, paddingHorizontal: 20 }}
    >
      <View className="items-center">
        <View className="items-center justify-center rounded-full" style={{ width: 84, height: 84, backgroundColor: c.primary }}>
          <Text className="text-3xl font-extrabold text-white">{initials}</Text>
        </View>
        <Text className="mt-3 text-xl font-bold" style={{ color: c.text }}>
          {user?.full_name}
        </Text>
        <Text className="text-sm" style={{ color: c.muted }}>
          {user?.phone}
        </Text>
      </View>

      <View className="mt-8 rounded-2xl p-4" style={{ backgroundColor: c.card }}>
        <Text className="mb-3 text-xs font-medium uppercase" style={{ color: c.muted, letterSpacing: 1 }}>
          {t('language', language)}
        </Text>
        <View className="flex-row" style={{ gap: 8 }}>
          {(['ar', 'fr'] as const).map((l) => (
            <Pressable
              key={l}
              onPress={() => setLanguage(l)}
              accessibilityRole="button"
              accessibilityState={{ selected: language === l }}
              className="flex-1 items-center justify-center rounded-full"
              style={{ minHeight: 48, backgroundColor: language === l ? c.primary : c.secondary }}
            >
              <Text className="text-sm font-bold" style={{ color: language === l ? '#fff' : c.primary }}>
                {l === 'ar' ? 'العربية' : 'Français'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {user?.role === 'owner' && (
        <Pressable
          onPress={() => router.push('/(owner)/agenda')}
          accessibilityRole="button"
          className="mt-4 flex-row items-center rounded-2xl p-4"
          style={{ backgroundColor: c.card, gap: 12, minHeight: 56 }}
        >
          <Ionicons name="storefront-outline" size={22} color={c.primary} />
          <Text className="flex-1 text-base font-semibold" style={{ color: c.text }}>
            {t('ownerSpace', language)}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={c.muted} />
        </Pressable>
      )}

      <View className="mt-8">
        <Button title={t('logout', language)} variant="outline" onPress={doLogout} loading={isSubmitting} />
      </View>
    </ScrollView>
  );
}