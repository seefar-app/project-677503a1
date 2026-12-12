import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { ZelligeMark } from '@/components/shared/ZelligeMark';
import { useAuthStore } from '@/store/useAuthStore';
import { t } from '@/constants/i18n';
import { useTheme } from '@/hooks/useTheme';

export default function Login() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { language, requestOtp, isSubmitting, authError, clearError } = useAuthStore();
  const [phone, setPhone] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async () => {
    clearError();
    setLocalError(null);
    if (!phone.trim()) {
      setLocalError(t('err_phone', language));
      return;
    }
    const ok = await requestOtp(phone);
    if (ok) router.push('/(auth)/otp');
  };

  const error = localError ?? authError;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24, paddingHorizontal: 20 }}
      >
        <ZelligeMark size={56} color={c.primary} strokeWidth={1.6} />
        <Text className="mt-5 text-3xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
          {t('login', language)}
        </Text>
        <Text className="mb-8 mt-2 text-sm" style={{ color: c.muted }}>
          {t('demoOtp', language)}
        </Text>
        <Field
          label={t('phone', language)}
          value={phone}
          onChangeText={(v) => {
            setPhone(v);
            setLocalError(null);
            clearError();
          }}
          keyboardType="phone-pad"
          placeholder="+213 555 12 34 56"
          rtl={false}
        />
        {error ? (
          <Text className="mb-4 text-sm font-medium" style={{ color: c.error }} accessibilityLiveRegion="polite">
            {error}
          </Text>
        ) : null}
        <Button title={t('continue', language)} onPress={submit} loading={isSubmitting} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}