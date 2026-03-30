import { DefaultTheme } from '@react-navigation/native';
import { Platform, TextStyle, ViewStyle } from 'react-native';

const iosShadow: ViewStyle = {
  shadowColor: '#18443C',
  shadowOpacity: 0.08,
  shadowRadius: 20,
  shadowOffset: {
    width: 0,
    height: 10,
  },
};

export const theme = {
  colors: {
    background: '#F7F4EE',
    card: '#FFFDFC',
    cardMuted: '#F1EBE0',
    primary: '#1F6B5C',
    primarySoft: '#DCEEE6',
    secondary: '#B48A5A',
    text: '#1F2A28',
    textMuted: '#6E7773',
    border: '#E7DED0',
    success: '#4E8A67',
    warning: '#C38A48',
    danger: '#B65C57',
    searchBackground: '#F3EEE5',
    tabBar: '#FFF9F1',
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
    md: 22,
    lg: 30,
    pill: 999,
  },
  typography: {
    display: Platform.select({
      ios: 'Geeza Pro',
      default: 'serif',
    }),
    body: Platform.select({
      ios: 'Geeza Pro',
      android: 'sans-serif',
      default: 'serif',
    }),
    medium: Platform.select({
      ios: 'Geeza Pro',
      android: 'sans-serif-medium',
      default: 'serif',
    }),
  },
  textSizes: {
    caption: 13,
    body: 17,
    title: 26,
    hero: 34,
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
