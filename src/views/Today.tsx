import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Today() {
  return (
    <SafeAreaView className="mt-5 flex-1 items-center">
      <Text className="ml-4 text-3xl font-bold text-blue-300">
        Heute ansicht mit Geräte zeiten etc was dazugehört
      </Text>
    </SafeAreaView>
  );
}
