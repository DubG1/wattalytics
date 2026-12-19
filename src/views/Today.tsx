import { useState } from 'react';
import { StyleSheet, View, Pressable, Text, Image, ScrollView, } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';


import { typography } from '@/lib/theme';
import { colors } from '@/lib/colors'

export default function Today() {
    const [isCheapest, setIsCheapest] = useState(true);
    return (
        <SafeAreaView className="bg-background flex-1">
            {/*contentContainerStyle={{ padding: 20 }}*/}
            <ScrollView contentContainerStyle={{ padding: 20 }} >
                <View className="flex-row justify-between">
                    <View>
                        <Text className='text-text'>
                            CURRENT DATE</Text>
                        <Text className="text-3xl font-extrabold text-text">
                            GUTEN MORGEN
                        </Text>
                    </View>
                    <View className='items-end'>
                        <Text className="text-text">
                            CURRENT LOCATION
                        </Text>
                        <Text className="text-text">
                            DYNAMIC FARE
                        </Text>
                    </View>


                </View>
                <View className='bg-surface rounded-3xl p-5 mt-2 ' >
                    <View className=' bg-background rounded-full flex-row p-1 '>
                        <Pressable className='bg-surface flex-1 rounded-full py-4 justfy-center items-center'>
                            <Text className='text-text font-extrabold'> Am günstigsten</Text>
                        </Pressable>

                        <Pressable className=' flex-1 rounded-full py-4 justfy-center items-center'>
                            <Text className='text-text font-bold'> Am grünsten</Text>
                        </Pressable>
                    </View>
                    <Text className='pt-16 text-text' >THE PRICE</Text>
                </View>
                <View className=''>
                    {/*devices list, titles*/}
                </View>
                <View>
                    {/*warning and buttons*/}
                </View>
            </ScrollView>

        </SafeAreaView>
    );
}

