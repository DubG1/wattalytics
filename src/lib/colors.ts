// Farben aus dem Design "Wattalytics – App-Screens".
// Einzige Quelle für alle Farben: theme.ts und tailwind.config.js lesen sie von hier.
// Wichtig: Hier nichts aus React Native importieren, sonst kann Tailwind die Datei nicht laden.
// bg- text- border-
export const colors = {
  background: '#F6F0E8',      // Hintergrund aller Screens
  surface: '#FFFDF9',         // Karten, Tab-Leiste
  primary: '#7A3E22',         // Kastanienbraun: Buttons, aktiver Tab, Links
  text: '#2E2621',            // Haupttext (warmes Fast-Schwarz)
  textSecondary: '#6B5F57',   // Nebentext, inaktive Tabs

  // --- Buttons und Linien ---
  primaryPressed: '#5C2D18',  // Button gedrückt / Link-Hover
  onPrimary: '#FFFFFF',       // Text auf braunem Button
  border: '#EFE6DB',          // Trennlinien in Karten, Chip-Hintergrund
  borderStrong: '#E8DED2',    // Linie über der Tab-Leiste
  accentSoft: '#F2E3D6',      // heller Kreis im Willkommen-Screen

  // --- Eingabefelder ---
  inputBackground: '#F9F4EE',
  inputBorder: '#D9CCBD',

  // --- Abzeichen (z. B. "Vorlage" bei Geräten) ---
  chipText: '#5C4A3E',        // Hintergrund: colors.border

  // --- Preis-Farben (Farbband "Heute") ---
  priceLow: '#6E9B6A',        // günstig
  priceMid: '#E6B05A',        // mittel
  priceHigh: '#9E3B2A',       // teuer

  // --- Hinweis-Karten (Hintergrund + Text) ---
  successBackground: '#E3EDDF', // z. B. "Erinnerung um 11:55"
  successText: '#2F4F2C',
  warningBackground: '#F8E9CB', // z. B. Sonnenrabatt
  warningText: '#4A3412',
  dangerBackground: '#F3D9D2', // z. B. "Alle drei um 12:00?" (über dem Limit)
  dangerText: '#4A1C12',

  // --- dunkle Fläche (Kamera-Bereich beim Energielabel-Scan) ---
  darkSurface: '#3B302A',
};
