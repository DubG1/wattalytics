import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { typography } from '@/lib/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useState } from 'react';
import { deviceSchema } from '@/models/device';
import * as Crypto from 'expo-crypto';
import { toNumber } from '@/lib/numbers';
import { createDevice } from '@/services/deviceStorage';
import FormInput from '@/components/FormInput';
import { BrownAppButton } from '@/components/AppButtons';

// Typ der Props, die der Stack diesem Screen gibt. React Navigation in App.tsx ruft die Komponente auf und übergibt ihr 2 Props: navigation (Seite wechseln) und route (Parameter)
// RootStackParamList: die Liste aller Screens im Stack mit ihren Parametern.
// 'DeviceForm': dieser Screen, so weiß TypeScript, dass es hier eine optionale deviceId geben kann.
type Props = NativeStackScreenProps<RootStackParamList, 'DeviceForm'>;

// Leeres Formular. Alle Werte sind Text, weil TextInput immer Text liefert.
// In Zahlen umgewandelt wird erst beim Speichern (handleSave).
const EMPTY_FORM = { name: '', energyKwH: '', durationHours: '', peakKW: '' };
type FormField = keyof typeof EMPTY_FORM; // nur die Feldnamen: 'name' | 'energyKwH' | 'durationHours' | 'peakKW'
type FormErrors = Partial<Record<FormField, string>>; // Record: ein Text pro Feldname, Partial: jeder darf fehlen

// Formular zum Anlegen und Bearbeiten von Geräten (WAT-19)
export default function DeviceForm({ navigation }: Props) {
  const [form, setForm] = useState(EMPTY_FORM); // was gerade in den Feldern steht
  const [errors, setErrors] = useState<FormErrors>({}); // Meldung pro Feld, {} = keine Fehler
  const [isSaving, setIsSaving] = useState(false); // sperrt den Knopf beim Speichern

  // Ändert nur ein Feld: ...old kopiert alle Felder, [field] überschreibt eines davon. [field] bedeutet: Der Feldname kommt aus der Variable, z.B. name
  function changeField(field: FormField, text: string) {
    setForm((old) => ({ ...old, [field]: text }));
  }

  // Läuft beim Tippen auf „Gerät speichern“: prüfen, speichern, zurück zur Liste
  async function handleSave() {
    // 1. Eingaben prüfen: safeParse liefert success/!success, Gültige Werte stehen in result.data, Fehler in result.error.issues
    const result = deviceSchema.safeParse({
      id: Crypto.randomUUID(), // eindeutige ID
      name: form.name,
      energyKwH: toNumber(form.energyKwH),
      durationHours: toNumber(form.durationHours),
      peakKW: toNumber(form.peakKW),
    });

    // 2. Ungültig: Meldungen den Feldern zuordnen und abbrechen
    if (!result.success) {
      const newErrors: FormErrors = {};
      // issues enthält alle Validierungsfehler als List; die Schleife baut daraus ein Objekt mit Feldnamen als Schlüssel und den jeweiligen Fehlermeldungen als Wert
      // z. B. { peakKW: 'Leistung (kW) muss größer als 0 sein' }
      for (const issue of result.error.issues) {
        newErrors[issue.path[0] as FormField] = issue.message; // path[0] = Feldname, newErrors ist ein Objekt mit höchstens einer Meldung pro Feld
      }
      setErrors(newErrors); // Speichert die gesammelten Fehler im State, damit sie unter den Feldern angezeigt werden
      return; // Beendet die Funktion, damit keine ungültigen Daten gespeichert werden.
    }

    // 3. Gültig: alte Meldungen löschen, speichern und zurück zur Liste
    setErrors({});
    setIsSaving(true); // verhindert doppeltes Speichern
    try {
      await createDevice(result.data);
      navigation.goBack(); // zurück zur Liste, sie lädt durch useFocusEffect neu
    } catch (error) {
      console.error('Gerät speichern:', error);
      Alert.alert('Fehler', 'Konnte nicht speichern. Bitte nochmal versuchen.');
    } finally {
      setIsSaving(false); // läuft immer: Knopf wieder freigeben
    }
  }

  return (
    <ScrollView
      contentContainerClassName="gap-4 p-5"
      keyboardShouldPersistTaps="handled" // Knopf reagiert auch bei offener Tastatur sofort
      automaticallyAdjustKeyboardInsets // iPhone: Tastatur verdeckt kein Feld
    >
      <Text className="text-text" style={typography.h1}>
        Gerät hinzufügen
      </Text>
      {/* Jedes Feld zeigt seinen Wert aus form und meldet neuen Text an changeField */}
      <View className="gap-3 rounded-3xl bg-surface p-4">
        <FormInput
          label="Name"
          value={form.name}
          onChangeText={(text) => changeField('name', text)}
          error={errors.name}
        />
        <View className="flex-row gap-3">
          <View className="flex-1">
            <FormInput
              label="Verbrauch (kWh)"
              value={form.energyKwH}
              onChangeText={(text) => changeField('energyKwH', text)}
              error={errors.energyKwH}
              numeric
            />
          </View>
          <View className="flex-1">
            <FormInput
              label="Laufzeit (Std.)"
              value={form.durationHours}
              onChangeText={(text) => changeField('durationHours', text)}
              error={errors.durationHours}
              numeric
            />
          </View>
        </View>
        <FormInput
          label="Höchste Leistung (kW)"
          value={form.peakKW}
          onChangeText={(text) => changeField('peakKW', text)}
          error={errors.peakKW}
          numeric
        />
      </View>
      <BrownAppButton
        className='py-4 '
        title='Gerät speichern'
        onPress={handleSave}
        disabled={isSaving}
      />
      {/*<Pressable
        className="items-center rounded-full bg-primary py-4 active:bg-primaryPressed"
        disabled={isSaving}
        onPress={handleSave}>
        <Text className="text-onPrimary" style={typography.button}>
          Gerät speichern
        </Text>
      </Pressable>*/}

    </ScrollView>
  );
}
