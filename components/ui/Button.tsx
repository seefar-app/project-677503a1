import React from 'react';
import { ActivityIndicator, Pressable, Text, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({ title, onPress, variant = 'primary', loading, disabled, style }: Props) {
  const c = useTheme();
  const bg =
    variant === 'primary' ? c.primary : variant === 'secondary' ? c.secondary : variant === 'destructive' ? c.error : 'transparent';
  const fg = variant === 'primary' || variant === 'destructive' ? '#ffffff' : variant === 'secondary' ? c.primary : c.text;
  const borderColor = variant === 'outline' ? c.border : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      className="items-center justify-center rounded-full px-6"
      style={[
        { minHeight: 52, backgroundColor: bg, borderWidth: 1, borderColor, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text className="text-base font-bold" style={{ color: fg }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}