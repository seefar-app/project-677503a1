import React, { useState } from 'react';
import { ImageBackground, Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { t } from '@/constants/i18n';
import { Role } from '@/types';
import { useTheme } from '@/hooks/useTheme';

export default function Onboarding() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language, setLanguage } = useAuthStore();
  const [role, setRole] = useState<Role>('customer');

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800' }}
      style={{ flex: 1, backgroundColor: c.primary }}
      resizeMode="cover"
    >
      <LinearGradient
        colors={['rgba(28,25,23,0.15)', 'rgba(28,25,23,0.92)']}
        style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }}
      >
        <View className="flex-row justify-end gap-2">
          {(['ar', 'fr'] as const).map((l) => (
            <Pressable
              key={l}
              onPress={() => setLanguage(l)}
              accessibilityRole="button"
              accessibilityState={{ selected: language === l }}
              className="items-center justify-center rounded-full px-4"
              style={{ minHeight: 44, backgroundColor: language === l ? '#ffffff' : 'rgba(255,255,255,0.2)' }}
            >
              <Text className="text-sm font-bold" style={{ color: language === l ? c.primary : '#fff' }}>
                {l === 'ar' ? 'العربية' : 'Français'}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-1 justify-end">
          <Text className="text-4xl font-extrabold uppercase leading-tight text-white">
            {t('heroLine1', language)}
          </Text>
          <Text className="text-4xl font-extrabold uppercase leading-tight" style={{ color: '#fdba74' }}>
            {t('heroLine2', language)}
          </Text>
          <Text className="mb-5 mt-3 text-sm text-white/80">{t('chooseRole', language)}</Text>

          <View className="mb-5 gap-3">
            {(['customer', 'owner'] as Role[]).map((r) => {
              const on = role === r;
              return (
                <Pressable
                  key={r}
                  onPress={() => setRole(r)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  className="flex-row items-center rounded-2xl px-4"
                  style={{
                    minHeight: 60,
                    backgroundColor: on ? '#ffffff' : 'rgba(255,255,255,0.15)',
                    gap: 12,
                  }}
                >
                  <Ionicons
                    name={r === 'customer' ? 'person-outline' : 'storefront-outline'}
                    size={22}
                    color={on ? c.primary : '#fff'}
                  />
                  <Text className="flex-1 text-base font-bold" style={{ color: on ? c.text : '#fff' }}>
                    {t(r, language)}
                  </Text>
                  {on && <Ionicons name="checkmark-circle" size={22} color={c.primary} />}
                </Pressable>
              );
            })}
          </View>

          <Button
            title={t('continue', language)}
            onPress={() => router.push({ pathname: '/(auth)/signup', params: { role } })}
          />
          <Pressable
            onPress={() => router.push('/(auth)/login')}
            className="mt-3 items-center justify-center"
            style={{ minHeight: 44 }}
          >
            <Text className="text-sm font-semibold text-white">{t('login', language)}</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </ImageBackground>
  );
}