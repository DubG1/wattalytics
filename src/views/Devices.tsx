import { Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import { typography } from '@/lib/theme';

export default function Devices() {
  // Mit dem Typ prüft TypeScript Screen-Namen und Parameter
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView className="flex-1 p-5">
      <Text className="text-text" style={typography.h1}>
        Deine Geräte
      </Text>
      <Pressable
        className="mt-4 w-fit items-center rounded-full bg-primary px-6 py-3"
        onPress={() => navigation.navigate('DeviceForm')}>
        <Text className="text-onPrimary" style={typography.button}>
          + Gerät hinzufügen
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
