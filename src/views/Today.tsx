import { StyleSheet, View, Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';

import { typography } from '@/lib/theme';
import { colors } from '@/lib/theme'

export default function Today() {
    const[count, setCount] = useState(0);
    const[isOn, setIsOn] = useState(false);
    return (
        <View style={{ backgroundColor: colors.background, flex: 1 , justifyContent: 'center', alignItems: 'center', gap: 50 }}>
            <View>
                <View style={{ flexDirection: 'row', gap: 20}}>
                <Pressable onPress={() => setCount(count+1)}>
                    <Text>PLUS+1</Text>
                </Pressable>

                <Pressable onPress={() => setCount(count-1)}>
                    <Text>MINUS-1</Text>
                </Pressable>
                </View>
                <Text> Clicked: {count} times</Text>
            </View>
            <View style={{
                backgroundColor: colors.surface,
                padding: 20,
                borderRadius: 16,
                gap: 15
            }}>
                <Text style={{ color: colors.text }}>STOVE</Text>
            <Pressable onPress={() => alert('BURNING HOT!')}>
                <Text style = {{ color: colors.primary }}> TURN ON </Text>
            </Pressable>
            </View>

            <View>
                <Pressable onPress={() => alert('BURNING HOT!')}
                           style={{
                    backgroundColor: colors.primary,
                    paddingVertical: 14,
                    paddingHorizontal: 32,
                    borderRadius: 10,
                    alignSelf: 'center',

                }}>
                    <Text style={{ color: colors.onPrimary, fontWeight: 'bold'}}>
                        THE BIG BAD BUTTON
                    </Text>
                </Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 20}}>
            <Pressable onPress={() => {
                setCount(count + 1);
                alert('FINALLY GOD DAMN!');
            }}>
                <Text>CLICK ME FFS</Text>
            </Pressable>
                <Pressable onPress={()=> setCount(0)}>
                    <Text>RESET</Text>
                </Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 20}}>
                <Pressable onPress={() => setIsOn(!isOn)}>
                    <Text>WASHMASHINE  ON</Text>
                </Pressable>
                <Pressable onPress={() => setIsOn(false)}>
                    <Text>WASHMASHINE  OFF</Text>
                </Pressable>
            </View>
            <Text>
                Washmashine: {isOn ? 'ON ⚡' : 'OFF 💤'}
            </Text>
        </View>
    );
}