import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { colors, typography } from '@/lib/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useEffect, useState } from 'react';
import { deviceSchema } from '@/models/device';
import * as Crypto from 'expo-crypto';
import { toNumber, toText } from '@/lib/numbers';
import { createDevice, getDevice, updateDevice, deleteDevice } from '@/services/deviceStorage';
import FormInput from '@/components/FormInput';
import { BrownAppButton } from '@/components/AppButtons';
import { Ionicons } from '@expo/vector-icons';
import { DEVICE_TEMPLATES } from '@/data/deviceTemplates';

// Typ der Props, die der Stack diesem Screen gibt. React Navigation in App.tsx ruft die Komponente auf und übergibt ihr 2 Props: navigation (Seite wechseln) und route (Parameter)
// RootStackParamList: die Liste aller Screens im Stack mit ihren Parametern.
// 'DeviceForm': dieser Screen, so weiß TypeScript, dass es hier eine optionale deviceId geben kann.
type Props = NativeStackScreenProps<RootStackParamList, 'DeviceForm'>;

// Leeres Formular. Alle Werte sind Text, weil TextInput immer Text liefert.
// In Zahlen umgewandelt wird erst beim Speichern (handleSave).
const EMPTY_FORM = { name: '', energyKwH: '', durationHours: '', peakKW: '' };
type FormField = keyof typeof EMPTY_FORM; // nur die Feldnamen: 'name' | 'energyKwH' | 'durationHours' | 'peakKW'
type FormErrors = Partial<Record<FormField, string>>; // Record: ein Text pro Feldname, Partial: jeder darf fehlen

// Auswahl oben im Formular: sieben Vorlagen und „Eigenes Gerät“ mit leeren Feldern
const OWN_DEVICE = 'Eigenes Gerät';
const CHOICES = [
  ...DEVICE_TEMPLATES.map((template) => ({ label: template.name, values: template })), // map macht aus jeder Vorlage ein Objekt mit label "Text auf dem Knopf" und values "Werte für die Felder".
  { label: OWN_DEVICE, values: EMPTY_FORM },
];

// Formular zum Anlegen und Bearbeiten von Geräten (WAT-19)
export default function DeviceForm({ navigation, route }: Props) {
  const [form, setForm] = useState(EMPTY_FORM); // was gerade in den Feldern steht
  const [errors, setErrors] = useState<FormErrors>({}); // Meldung pro Feld, {} = keine Fehler
  const [isSaving, setIsSaving] = useState(false); // sperrt den Knopf beim Speichern
  const deviceId = route.params?.deviceId; // undefined = neues Gerät
  const [selected, setSelected] = useState(OWN_DEVICE); // Name der gewählten Vorlage

  // Ändert nur ein Feld: ...old kopiert alle Felder, [field] überschreibt eines davon. [field] bedeutet: Der Feldname kommt aus der Variable, z.B. name
  function changeField(field: FormField, text: string) {
    setForm((old) => ({ ...old, [field]: text }));
  }

  // Füllt alle vier Felder mit den Werten der Vorlage, gespeichert wird dabei noch nichts
  function pickTemplate(label: string, values: typeof EMPTY_FORM) {
    setSelected(label);
    setForm(values);
    setErrors({}); // alte Meldungen passen nicht mehr
  }

  // Läuft beim Tippen auf „Gerät speichern“: prüfen, speichern, zurück zur Liste
  async function handleSave() {
    // 1. Eingaben prüfen: safeParse liefert success/!success, Gültige Werte stehen in result.data, Fehler in result.error.issues
    const result = deviceSchema.safeParse({
      id: deviceId ?? Crypto.randomUUID(), // alte ID behalten oder neue erzeugen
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
      if (deviceId) {
        await updateDevice(deviceId, result.data);
      } else {
        await createDevice(result.data);
      }
      navigation.goBack(); // zurück zur Liste, sie lädt durch useFocusEffect neu
    } catch (error) {
      console.error('Gerät speichern:', error);
      Alert.alert('Fehler', 'Konnte nicht speichern. Bitte nochmal versuchen.');
    } finally {
      setIsSaving(false); // läuft immer: Knopf wieder freigeben
    }
  }

  // Löscht das Gerät und geht zurück zur Liste
  async function handleDelete(id: string) {
    try {
      await deleteDevice(id);
      navigation.goBack();
    } catch (error) {
      console.error('Gerät löschen:', error);
      Alert.alert('Fehler', 'Konnte nicht löschen. Bitte nochmal versuchen.');
    }
  }

  // Fragt zuerst nach, gelöscht wird erst beim Tippen auf „Löschen“
  function confirmDelete(id: string) {
    Alert.alert(
      `${form.name || 'Gerät'} löschen?`,
      'Das Gerät verschwindet aus deiner Liste und aus künftigen Plänen. Das kann man nicht rückgängig machen.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Löschen', style: 'destructive', onPress: () => handleDelete(id) },
      ]
    );
  }

  // Beim Bearbeiten: gespeichertes Gerät laden und das Formular damit füllen
  useEffect(() => {
    if (!deviceId) return; // neues Gerät: nichts laden
    async function loadDevice(id: string) {
      try {
        const device = await getDevice(id);
        if (!device) throw new Error(`Gerät nicht gefunden: ${id}`);
        setForm({
          name: device.name,
          energyKwH: toText(device.energyKwH),
          durationHours: toText(device.durationHours),
          peakKW: toText(device.peakKW),
        });
      } catch (error) {
        console.error('Gerät laden:', error);
        Alert.alert('Fehler', 'Das Gerät konnte nicht geladen werden.');
        navigation.goBack();
      }
    }
    loadDevice(deviceId);
  }, [deviceId, navigation]);

  return (
    <ScrollView
      contentContainerClassName="gap-4 p-5"
      keyboardShouldPersistTaps="handled" // Knopf reagiert auch bei offener Tastatur sofort
      automaticallyAdjustKeyboardInsets // iPhone: Tastatur verdeckt kein Feld
    >
      <View className="gap-1">
        <Text className="text-text" style={typography.h1}>
          {deviceId ? 'Gerät bearbeiten' : 'Gerät hinzufügen'}
        </Text>
        <Text className="text-textSecondary" style={typography.secondaryLarge}>
          {deviceId
            ? 'Ändere die Werte oder lösche das Gerät.'
            : 'Wähle eine Vorlage. Die Werte kannst du anpassen.'}
        </Text>
      </View>

      {/* Vorlagen nur bei einem neuen Gerät, die gewählte ist braun */}
      {!deviceId && (
        <View className="flex-row flex-wrap gap-2">
          {CHOICES.map(({ label, values }) => (
            <Pressable
              key={label}
              onPress={() => pickTemplate(label, values)}
              className={`rounded-full border px-4 py-3 ${selected === label ? 'border-primary bg-primary' : 'border-inputBorder bg-surface'}`}>
              <Text
                className={selected === label ? 'text-onPrimary' : 'text-text'}
                style={typography.button}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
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
        {/* Nur bei einer Vorlage gibt es einen Vorschlag */}
        {selected !== OWN_DEVICE && (
          <Text className="text-textSecondary" style={typography.secondary}>
            Weißt du den Wert nicht? Dann lass den Vorschlag stehen.
          </Text>
        )}
      </View>
      <BrownAppButton
        className="py-4"
        title={deviceId ? 'Änderungen speichern' : 'Gerät speichern'}
        onPress={handleSave}
        disabled={isSaving}
      />
      {/*<Pressable
        className="items-center rounded-full bg-primary py-4 active:bg-primaryPressed"
        disabled={isSaving}
        onPress={handleSave}>
        <Text className="text-onPrimary" style={typography.button}>
          {deviceId ? 'Änderungen speichern' : 'Gerät speichern'}
        </Text>
      </Pressable>*/}
      {/* Nur beim Bearbeiten: Ein neues Gerät kann man noch nicht löschen */}
      {deviceId && (
        <Pressable
          className="flex-row items-center justify-center gap-1 rounded-full border-2 border-priceHigh bg-surface py-4 active:opacity-60"
          disabled={isSaving}
          onPress={() => confirmDelete(deviceId)}>
          <Ionicons name="trash-outline" size={18} color={colors.priceHigh} />
          <Text className="text-priceHigh" style={typography.button}>
            Gerät löschen
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
