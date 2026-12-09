import { Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '@/hooks/useSession';
import { supabase } from '@/lib/supabase';

export default function Settings() {
  const { session } = useSession();

  return (
    <SafeAreaView className="mt-5 flex-1 items-center">
      <Text className="ml-4 text-3xl font-bold text-blue-300">Einstellungen</Text>
      <Text className="mt-6 text-white">{session?.user.email}</Text>
      <Pressable
        className="mt-4 rounded-xl bg-blue-500 px-6 py-3"
        onPress={() => supabase.auth.signOut()}>
        <Text className="font-bold text-white">Abmelden</Text>
      </Pressable>
    </SafeAreaView>
  );
}
