import { fonts, typography } from '@/lib/theme';
import { View, Text, TextInput } from 'react-native';

type Props = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string; // Meldung unter dem Feld, fehlt bei gültiger Eingabe
  numeric?: boolean; // true = Zahlentastatur
};

// Eingabefeld mit Beschriftung und Fehlermeldung
export default function FormInput({ label, value, onChangeText, error, numeric }: Props) {
  return (
    <View className="gap-1">
      <Text className="text-text" style={typography.bodyStrong}>
        {label}
      </Text>
      <TextInput
        className="rounded-xl border border-inputBorder bg-inputBackground p-3 text-text"
        style={{ fontFamily: fonts.regular, fontSize: 15 }}
        accessibilityLabel={label}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        value={value}
        onChangeText={onChangeText} // gibt neuen Text an die Elternkomponente weiter
      />
      {error && (
        <Text className="text-priceHigh" style={typography.secondary}>
          {error}
        </Text>
      )}
    </View>
  );
}
