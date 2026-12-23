import { Text, View } from 'react-native';
import { typography } from '@/lib/theme';

// Formular zum Anlegen und Bearbeiten von Geräten (WAT-19), Felder folgen
export default function DeviceForm() {
  return (
    <View className="flex-1 p-5">
      <Text className="text-text" style={typography.h1}>
        Gerät hinzufügen
      </Text>
    </View>
  );
}
