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

import Today from '@/views/Today';
import Plan from '@/views/Plan';
import Devices from '@/views/Devices';
import Savings from '@/views/Savings';
import Settings from '@/views/Settings';
import { colors, navTheme } from '@/lib/theme';

import './global.css';

const Tab = createBottomTabNavigator();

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
        <Tab.Navigator
          screenOptions={{ headerShown: false, tabBarInactiveTintColor: colors.textSecondary }}>
          <Tab.Screen
              name="Heute"
              component={Today}
              options={{
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="home" size={size} color={color} />
                )
              }}
          />
          <Tab.Screen
            name="Plan"
            component={Plan}
            options={{
              tabBarIcon: ({ color, size }) => (
                  <Ionicons name="time" size={size} color={color} />
              )
            }}
          />
          <Tab.Screen
            name="Geräte"
            component={Devices}
            options={{
              tabBarIcon: ({ color, size }) => (
                  <Ionicons name="flash" size={size} color={color} />
              )
            }}
          />
          <Tab.Screen
            name="Ersparnis"
            component={Savings}
            options={{
              tabBarIcon: ({ color, size }) => (
                  <Ionicons name="cash" size={size} color={color} />
              )
            }}
          />
          <Tab.Screen
              name="Mehr"
              component={Settings}
              options={{
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="settings" size={size} color={color} />
                )
              }}
          />
        </Tab.Navigator>
      </NavigationContainer>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
