import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Savings() {
  return (
    <SafeAreaView className="mt-5 flex-1 items-center">
      <Text className="ml-4 text-3xl font-bold text-blue-300">
        Ersparnisse berechnen und anzeigen
      </Text>
    </SafeAreaView>
  );
}
