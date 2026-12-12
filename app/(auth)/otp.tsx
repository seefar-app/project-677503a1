import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { useAuthStore } from '@/store/useAuthStore';
import { t } from '@/constants/i18n';
import { useTheme } from '@/hooks/useTheme';

export default function Otp() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const { language, login, isSubmitting, authError, clearError, pendingPhone } = useAuthStore();
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(30);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  // Navigation after success is handled by the root layout auth redirect.
  const submit = async () => {
    clearError();
    setLocalError(null);
    if (code.length < 6) {
      setLocalError(t('err_otp', language));
      return;
    }
    await login(code);
  };

  const error = localError ?? authError;

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24, paddingHorizontal: 20 }}
    >
      <Text className="text-3xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
        {t('verify', language)}
      </Text>
      <Text className="mb-2 mt-2 text-sm" style={{ color: c.muted }}>
        {pendingPhone}
      </Text>
      <Text className="mb-8 text-sm font-medium" style={{ color: c.primary }}>
        {t('demoOtp', language)}
      </Text>
      <Field
        label="OTP"
        value={code}
        onChangeText={(v) => {
          setCode(v.replace(/\D/g, '').slice(0, 6));
          setLocalError(null);
          clearError();
        }}
        keyboardType="number-pad"
        placeholder="••••••"
        maxLength={6}
      />
      {error ? (
        <Text className="mb-4 text-sm font-medium" style={{ color: c.error }}>
          {error}
        </Text>
      ) : null}
      <Button title={t('verify', language)} onPress={submit} loading={isSubmitting} />
      <Pressable
        disabled={seconds > 0}
        onPress={() => setSeconds(30)}
        className="mt-4 items-center justify-center"
        style={{ minHeight: 44, opacity: seconds > 0 ? 0.5 : 1 }}
      >
        <Text className="text-sm font-semibold" style={{ color: c.primary, fontVariant: ['tabular-nums'] }}>
          {t('resend', language)}
          {seconds > 0 ? ` · 0:${String(seconds).padStart(2, '0')}` : ''}
        </Text>
      </Pressable>
    </ScrollView>
  );
}