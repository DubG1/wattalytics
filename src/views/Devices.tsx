import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { typography } from '@/lib/theme';
import { toText } from '@/lib/numbers';
import { useCallback, useState } from 'react';
import type { Device } from '@/models/device';
import { getDevices } from '@/services/deviceStorage';
import { BrownAppButton } from '@/components/AppButtons';

type Status = 'loading' | 'error' | 'ready';

export default function Devices() {
  // Mit dem Typ prüft TypeScript Screen-Namen und Parameter
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [devices, setDevices] = useState<Device[]>([]); // Geräte für die Liste, am Anfang leer
  const [status, setStatus] = useState<Status>('loading'); // Ladekreis, Fehlermeldung oder Liste

  // Lädt alle Geräte und setzt den Status.
  // useCallback führt die Funktion nicht aus, sondern merkt sie sich: [] = bei jedem Rendern dieselbe
  const loadDevices = useCallback(async () => {
    try {
      const list = await getDevices(); // wartet, bis die Geräte da sind
      list.sort((a, b) => a.name.localeCompare(b.name)); // der Speicher hat keine feste Reihenfolge
      setDevices(list);
      setStatus('ready');
    } catch (error) {
      console.error('Geräte laden:', error);
      setStatus('error');
    }
  }, []);

  // Läuft jedes Mal, wenn der Screen sichtbar wird, damit neue Geräte sofort erscheinen
  useFocusEffect(
    // Ohne useCallback: laden → neu rendern → neue Funktion → Effekt lädt wieder → Endlosschleife
    useCallback(() => {
      loadDevices();
    }, [loadDevices])
  );

  return (
    <SafeAreaView className="flex-1 p-5">
      <Text className="text-text" style={typography.h1}>
        Deine Geräte
      </Text>
      {/*replaced with BrownAppButton, no function changes */}
      <BrownAppButton
        className='my-4 items-center self-center px-6 py-3 '
        title="+ Gerät hinzufügen"
        onPress={() => navigation.navigate('DeviceForm')} />
      {/*      <Pressable
        className="my-4 items-center self-center rounded-full bg-primary px-6 py-3 active:bg-primaryPressed"
        onPress={() => navigation.navigate('DeviceForm')}>
        <Text className="text-onPrimary" style={typography.button}>
          + Gerät hinzufügen
        </Text>
      </Pressable>
*/}
      {status === 'loading' && <ActivityIndicator />}

      {status === 'error' && (
        <View className="items-center gap-4">
          <Text className="text-text" style={typography.body}>
            Deine Geräte konnten nicht geladen werden.
          </Text>
          {/*replaced with BrownAppButton, no function changes */}
          <BrownAppButton
            className='px-6 py-3 '
            onPress={loadDevices}
            title='Nochmal versuchen' />
          {/* <Pressable
            className="rounded-full bg-primary px-6 py-3 active:bg-primaryPressed"
            onPress={loadDevices}>
            <Text className="text-onPrimary" style={typography.button}>
              Nochmal versuchen
            </Text>
          </Pressable>*/}
        </View>
      )}

      {status === 'ready' && (
        <FlatList
          className="grow-0 rounded-3xl bg-surface px-4"
          data={devices}
          keyExtractor={(device) => device.id}
          ItemSeparatorComponent={() => <View className="h-px bg-border" />}
          ListEmptyComponent={
            <Text className="py-3 text-textSecondary" style={typography.body}>
              Noch keine Geräte.
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              className="py-3 active:opacity-60"
              onPress={() => navigation.navigate('DeviceForm', { deviceId: item.id })}>
              <Text className="text-text" style={typography.bodyStrong}>
                {item.name}
              </Text>
              <Text className="text-textSecondary" style={typography.secondary}>
                {toText(item.energyKwH)} kWh, {toText(item.durationHours)} Std., bis{' '}
                {toText(item.peakKW)} kW
              </Text>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
