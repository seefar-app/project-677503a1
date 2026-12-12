import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { useAuthStore } from '@/store/useAuthStore';
import { t } from '@/constants/i18n';
import { Role } from '@/types';
import { useTheme } from '@/hooks/useTheme';

export default function Signup() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string }>();
  const role: Role = params.role === 'owner' ? 'owner' : 'customer';
  const { language, signup, isSubmitting, authError, clearError } = useAuthStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [center, setCenter] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async () => {
    clearError();
    setLocalError(null);
    if (!name.trim()) {
      setLocalError(t('err_name', language));
      return;
    }
    if (role === 'owner' && !center.trim()) {
      setLocalError(t('err_center', language));
      return;
    }
    const ok = await signup(phone, name.trim(), role, role === 'owner' ? center.trim() : undefined);
    if (ok) router.push('/(auth)/otp');
  };

  const error = localError ?? authError;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24, paddingHorizontal: 20 }}
      >
        <Text className="mb-8 text-3xl font-extrabold uppercase leading-tight" style={{ color: c.text }}>
          {t('signup', language)}
        </Text>
        <Field label={t('fullName', language)} value={name} onChangeText={setName} rtl={language === 'ar'} />
        <Field label={t('phone', language)} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+213 555 12 34 56" />
        {role === 'owner' && (
          <Field label={t('centerName', language)} value={center} onChangeText={setCenter} rtl={language === 'ar'} />
        )}
        {error ? (
          <Text className="mb-4 text-sm font-medium" style={{ color: c.error }}>
            {error}
          </Text>
        ) : null}
        <Button title={t('continue', language)} onPress={submit} loading={isSubmitting} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}