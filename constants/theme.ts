import { DefaultTheme } from '@react-navigation/native';
import { Platform, TextStyle, ViewStyle } from 'react-native';

const iosShadow: ViewStyle = {
  shadowColor: '#0E1822',
  shadowOpacity: 0.09,
  shadowRadius: 26,
  shadowOffset: {
    width: 0,
    height: 16,
  },
};

export const theme = {
  colors: {
    background: '#F4EFE6',
    card: 'rgba(255, 252, 246, 0.94)',
    cardMuted: '#EEE5D7',
    primary: '#C48B31',
    primarySoft: '#F1DFC0',
    secondary: '#146257',
    text: '#18212B',
    textMuted: '#66727C',
    border: '#E5D7C1',
    success: '#4E8A67',
    warning: '#C79245',
    danger: '#B5655D',
    searchBackground: '#F7F0E3',
    tabBar: 'rgba(255, 250, 241, 0.96)',
    highlight: '#F7E9CB',
    darkSurface: '#20303A',
  },
  spacing: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
  },
  radius: {
    sm: 14,
    md: 24,
    lg: 32,
    pill: 999,
  },
  typography: {
    display: 'Cairo-Bold',
    body: 'Cairo-Regular',
    medium: 'Cairo-Bold',
    quran: 'KFGQPC-Uthmanic-HAFS-Regular',
    quranAlt: 'AmiriQuran-Regular',
  },
  textSizes: {
    caption: 13,
    body: 17,
    title: 27,
    hero: 36,
  },
  shadow: Platform.select({
    ios: iosShadow,
    android: {
      elevation: 4,
    },
    default: {},
  }) as ViewStyle,
};

export const navigationTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.primary,
    background: theme.colors.background,
    card: theme.colors.card,
    text: theme.colors.text,
    border: theme.colors.border,
    notification: theme.colors.secondary,
  },
};

export const getTextStyle = (fontScale = 1): TextStyle => ({
  fontFamily: theme.typography.body,
  fontSize: theme.textSizes.body * fontScale,
  color: theme.colors.text,
  textAlign: 'right',
  writingDirection: 'rtl',
  lineHeight: theme.textSizes.body * fontScale * 1.9,
});
