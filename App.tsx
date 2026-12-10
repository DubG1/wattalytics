import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeBottomTabNavigator,
  type NativeBottomTabIcon,
} from '@react-navigation/bottom-tabs/unstable';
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

const Tab = createNativeBottomTabNavigator();

type SFSymbol = Extract<NativeBottomTabIcon, { type: 'sfSymbol' }>['name'];

const sfSymbol =
  (name: SFSymbol, focusedName: SFSymbol) =>
  ({ focused }: { focused: boolean }): NativeBottomTabIcon => ({
    type: 'sfSymbol',
    name: focused ? focusedName : name,
  });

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
            options={{ tabBarIcon: sfSymbol('house', 'house.fill') }}
          />
          <Tab.Screen
            name="Plan"
            component={Plan}
            options={{ tabBarIcon: sfSymbol('clock', 'clock.fill') }}
          />
          <Tab.Screen
            name="Geräte"
            component={Devices}
            options={{ tabBarIcon: sfSymbol('powerplug.portrait', 'powerplug.portrait.fill') }}
          />
          <Tab.Screen
            name="Ersparnis"
            component={Savings}
            options={{ tabBarIcon: sfSymbol('eurosign', 'eurosign') }}
          />
          <Tab.Screen
            name="Mehr"
            component={Settings}
            options={{ tabBarIcon: sfSymbol('gearshape', 'gearshape.fill') }}
          />
        </Tab.Navigator>
      </NavigationContainer>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
