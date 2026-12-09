import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import {
  createNativeBottomTabNavigator,
  type NativeBottomTabIcon,
} from '@react-navigation/bottom-tabs/unstable';
import { StatusBar } from 'expo-status-bar';
import { Appearance, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Tab0 from '@/views/Tab0';
import Tab1 from '@/views/Tab1';
import Tab2 from '@/views/Tab2';
import Settings from '@/views/Settings';
import Login from '@/views/Login';
import { useSession } from '@/hooks/useSession';

import './global.css';

if (Platform.OS !== 'web') {
  Appearance.setColorScheme('dark');
}

const Tab = createNativeBottomTabNavigator();

type SFSymbol = Extract<NativeBottomTabIcon, { type: 'sfSymbol' }>['name'];

const sfSymbol =
  (name: SFSymbol, focusedName: SFSymbol) =>
  ({ focused }: { focused: boolean }): NativeBottomTabIcon => ({
    type: 'sfSymbol',
    name: focused ? focusedName : name,
  });

export default function App() {
  const { session, loading } = useSession();

  if (loading) return <View className="flex-1 bg-black" />;

  return (
    <SafeAreaProvider>
      {session ? (
        <NavigationContainer theme={DarkTheme}>
          <Tab.Navigator screenOptions={{ headerShown: false }}>
            <Tab.Screen
              name="Erste Seite"
              component={Tab0}
              options={{ tabBarIcon: sfSymbol('house', 'house') }}
            />
            <Tab.Screen
              name="Listen"
              component={Tab1}
              options={{ tabBarIcon: sfSymbol('list.bullet', 'list.bullet') }}
            />
            <Tab.Screen
              name="TBD"
              component={Tab2}
              options={{ tabBarIcon: sfSymbol('cloud', 'cloud.fill') }}
            />
            <Tab.Screen
              name="Einstellungen"
              component={Settings}
              options={{ tabBarIcon: sfSymbol('gearshape', 'gearshape.fill') }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      ) : (
        <Login />
      )}
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
