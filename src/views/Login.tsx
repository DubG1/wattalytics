import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '@/lib/supabase';
import { colors } from '@/lib/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (mode: 'signIn' | 'signUp') => {
    setBusy(true);
    setMessage(null);
    const credentials = { email: email.trim(), password };
    const { error } =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp(credentials);
    setBusy(false);
    if (error) setMessage(error.message);
  };

  return (
    <SafeAreaView className="flex-1 justify-center bg-background px-6">
      <Text className="mb-8 text-center text-3xl font-bold text-ink">Wattalytics</Text>
      <TextInput
        className="mb-3 rounded-xl bg-surface px-4 py-3 text-ink"
        placeholder="E-Mail"
        placeholderTextColor={colors.textSecondary}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        className="mb-4 rounded-xl bg-surface px-4 py-3 text-ink"
        placeholder="Passwort"
        placeholderTextColor={colors.textSecondary}
        secureTextEntry
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
      />
      {message && <Text className="mb-3 text-center text-red-400">{message}</Text>}
      <Pressable
        className="items-center rounded-xl bg-primary py-3"
        disabled={busy}
        onPress={() => submit('signIn')}>
        {busy ? (
          <ActivityIndicator color={colors.surface} />
        ) : (
          <Text className="font-bold text-surface">Anmelden</Text>
        )}
      </Pressable>
      <Pressable className="mt-4 items-center" disabled={busy} onPress={() => submit('signUp')}>
        <Text className="text-muted">Registrieren</Text>
      </Pressable>
    </SafeAreaView>
  );
}
