import { DefaultTheme, type Theme } from '@react-navigation/native';
import type { TextStyle } from 'react-native';

import { colors } from './colors';

// Die Farben stehen in colors.ts
export { colors };

// Schrift im Design: Figtree, Stärken 400–800.
// Wichtig: Die Stärke über fontFamily wählen (fonts.bold), nicht über fontWeight. Mit eigenen Schriften wählt Android sonst oft die falsche Datei.
// Die Namen müssen mit den Schriften übereinstimmen, die App.tsx mit useFonts lädt.
export const fonts = {
  regular: 'Figtree_400Regular',        // 400 – normaler Text
  medium: 'Figtree_500Medium',          // 500 – im Design geladen
  semiBold: 'Figtree_600SemiBold',      // 600 – Einheit neben der großen Zahl
  bold: 'Figtree_700Bold',              // 700 – Titel, Gerätenamen, Buttons, aktiver Tab
  extraBold: 'Figtree_800ExtraBold',    // 800 – Überschrift und große Zahl
};

// Textstile aus dem Design (Screen "5 Heute").
// lineHeight ist in React Native eine Zahl in Pixeln, kein Faktor: normal Schriftgröße × 1,45, Überschrift × 1,15, große Zahl × 1.
export const typography = {
  // große Zahl, z. B. "28" ct/kWh
  number: { fontFamily: fonts.extraBold, fontSize: 36, lineHeight: 36, fontVariant: ['tabular-nums']},
  // Einheit neben der großen Zahl, z. B. "ct/kWh jetzt, mittel"
  numberUnit: { fontFamily: fonts.semiBold, fontSize: 15, lineHeight: 22 },
  // Überschrift des Screens, z. B. "Guten Morgen"
  h1: { fontFamily: fonts.extraBold, fontSize: 26, lineHeight: 30 },
  // Abschnittstitel, z. B. "Beste Startzeit für deine Geräte"
  h2: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25 },
  // normaler Text
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  // betonter Text, z. B. Gerätename "Waschmaschine"
  bodyStrong: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22 },
  // Text auf Buttons und im Umschalter
  button: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20 },
  // Nebentext (Farbe: colors.textSecondary), z. B. "Start 12:00, spart 0,15 €"
  secondary: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  // Hinweis-Text in Karten, z. B. "Am günstigsten: 12 bis 14 Uhr"
  secondaryLarge: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  // Tab-Leiste und Zeitachse (aktiver Tab: fonts.bold)
  small: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },
} satisfies Record<string, TextStyle>;

// Farben und Schrift für React Navigation (z. B. Tab-Leiste).
// fontWeight steht hier nur, weil React Navigation es verlangt.
export const navTheme: Theme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.borderStrong, 
    notification: colors.primary,
  },
  fonts: {
    regular: { fontFamily: fonts.regular, fontWeight: '400' },
    medium: { fontFamily: fonts.medium, fontWeight: '500' },
    bold: { fontFamily: fonts.bold, fontWeight: '700' },
    heavy: { fontFamily: fonts.extraBold, fontWeight: '800' },
  },
};
