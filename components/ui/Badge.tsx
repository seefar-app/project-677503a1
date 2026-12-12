import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

type Tone = 'success' | 'warning' | 'error' | 'neutral' | 'primary';

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const c = useTheme();
  const map: Record<Tone, { bg: string; fg: string }> = {
    success: { bg: '#dcfce7', fg: '#166534' },
    warning: { bg: '#fef3c7', fg: '#92400e' },
    error: { bg: '#fee2e2', fg: '#991b1b' },
    neutral: { bg: c.border, fg: c.text },
    primary: { bg: c.secondary, fg: c.primary },
  };
  const m = map[tone];
  return (
    <View className="self-start rounded-full px-3 py-1" style={{ backgroundColor: m.bg }}>
      <Text className="text-xs font-semibold" style={{ color: m.fg }}>
        {label}
      </Text>
    </View>
  );
}