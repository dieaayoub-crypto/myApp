import { getTextStyle, theme } from '@/constants/theme';
import { useAppStore } from '@/providers/app-provider';

export function useAppTheme() {
  const { state } = useAppStore();

  return {
    theme,
    fontScale: state.fontScale,
    textStyle: getTextStyle(state.fontScale),
  };
}
