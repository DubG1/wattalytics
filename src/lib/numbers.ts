// Wandelt eine Zahl in Text mit Komma um, z. B. 7.4 → '7,4'.
// Für Anzeige und Eingabefelder, gespeichert wird immer die Zahl.
export function toText(value: number): string {
  return String(value).replace('.', ',');
}

// Wandelt eine Eingabe in eine Zahl um, z. B. '7,4' → 7.4.
// Ungültiger Text wird zu NaN, ein leeres Feld zu 0. Beides lehnt deviceSchema ab.
export function toNumber(text: string): number {
  return Number(text.replace(',', '.'));
}
