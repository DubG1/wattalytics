import { NavigationContainer } from '@react-navigation/native';
/**
 * anstelle von import/... @react-navigation/bottom-tabs/unstable
 * sfSymbols auch weg, da es nur für IOS
 */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import {
  useFonts,
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Figtree_800ExtraBold,
} from '@expo-google-fonts/figtree';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

import Today from '@/views/Today';
import Plan from '@/views/Plan';
import Devices from '@/views/Devices';
import Savings from '@/views/Savings';
import Settings from '@/views/Settings';
import DeviceForm from '@/views/DeviceForm';
import { colors, navTheme } from '@/lib/theme';

import './global.css';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

// Eigene Komponente, damit der Stack alle fünf Tabs als einen Screen benutzen kann
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false, tabBarInactiveTintColor: colors.textSecondary }}>
      <Tab.Screen
        name="Heute"
        component={Today}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Plan"
        component={Plan}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="time" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Geräte"
        component={Devices}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="flash" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Ersparnis"
        component={Savings}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="cash" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Mehr"
        component={Settings}
        options={{
          tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular,
    Figtree_500Medium,
    Figtree_600SemiBold,
    Figtree_700Bold,
    Figtree_800ExtraBold,
  });

  // Warten, bis die Schrift geladen ist. Bei einem Fehler startet die App mit der Systemschrift.
  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navTheme}>
        {/* DeviceForm liegt im Stack über den Tabs, darum ist es von „Heute“ und „Geräte“ erreichbar */}
        <Stack.Navigator>
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="DeviceForm"
            component={DeviceForm}
            options={{
              title: '', // Überschrift steht schon im Screen
              headerBackTitle: 'Zurück', // Text neben dem Pfeil
              headerShadowVisible: false,
              headerStyle: { backgroundColor: colors.background },
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
