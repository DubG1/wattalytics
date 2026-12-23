// Wandelt eine Zahl in Text mit Komma um, z. B. 7.4 → '7,4'.
// Für Anzeige und Eingabefelder, gespeichert wird immer die Zahl.
export function toText(value: number): string {
  return String(value).replace('.', ',');
}
