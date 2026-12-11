import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { typography } from '@/lib/theme';

export default function Today() {
  return (
    <SafeAreaView className="mt-5 flex-1 items-center">
      <Text className="ml-4 text-text" style={typography.h1}>
        Heute ansicht mit Geräte zeiten etc was dazugehört
      </Text>
    </SafeAreaView>
  );
}
