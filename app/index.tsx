import React from 'react';
import { View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

// The root layout owns every auth redirect; this is only the entry placeholder.
export default function Index() {
  const c = useTheme();
  return <View style={{ flex: 1, backgroundColor: c.background }} />;
}