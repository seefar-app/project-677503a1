import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props extends TextInputProps {
  label: string;
  rtl?: boolean;
}

export function Field({ label, rtl, ...rest }: Props) {
  const c = useTheme();
  return (
    <View className="mb-4">
      <Text className="mb-2 text-xs font-medium" style={{ color: c.muted }}>
        {label}
      </Text>
      <TextInput
        {...rest}
        placeholderTextColor={c.muted}
        accessibilityLabel={label}
        className="rounded-2xl px-4 text-base"
        style={{
          minHeight: 52,
          backgroundColor: c.card,
          color: c.text,
          borderWidth: 1,
          borderColor: c.border,
          textAlign: rtl ? 'right' : 'left',
        }}
      />
    </View>
  );
}