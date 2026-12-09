import { DefaultTheme, type Theme } from '@react-navigation/native';

// Keep in sync with the colors in tailwind.config.js
export const colors = {
  background: '#F7F0E8',
  surface: '#FDFCFA',
  primary: '#6F592D',
  text: '#000000',
  textSecondary: '#475569',
};

export const navTheme: Theme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: '#E5DCCB',
    notification: colors.primary,
  },
};
