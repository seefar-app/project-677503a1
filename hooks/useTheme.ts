import { useColorScheme } from 'react-native';
import { Colors, Palette } from '@/constants/Colors';

export function useTheme(): Palette {
  const scheme = useColorScheme();
  return scheme === 'dark' ? Colors.dark : Colors.light;
}