import { useState, useEffect } from 'react';
import { StyleSheet, View, Pressable, Text, Image, ScrollView } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { useNavigation } from '@react-navigation/native';
//standard 
import { BrownAppButton } from '@/components/AppButtons'



import { typography } from '@/lib/theme';
import { colors } from '@/lib/colors'
import { Device } from '@/models/device'

export default function Today() {

    const [devices, setDevices] = useState<Device[]>([])

    const navigation = useNavigation<any>();

    {/*mock states and values*/ }
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        //set to 60000ms to save battery and remove "second: "numeric"" below
        let timer = setInterval(() => { setNow(new Date()); }, 1000);
        return () => {
            clearInterval(timer);
        };
    }, []);
    const currentDateFormatted = now.toLocaleDateString("de-DE", {
        //day: "numeric",
        //month: "long",
        //year: "numeric",
        //only hour + minute will also show date and then the hour + min seperated by , 
        hour: "numeric",
        minute: "numeric",
        second: "numeric"

    });
    let timeOfDay = now.getHours();
    let greeting = '';
    if (timeOfDay < 11) {
        greeting = "GUTEN MORGEN";
    } else if (timeOfDay < 17) {
        greeting = "GUTEN TAG";
    } else {
        greeting = "GUTEN ABEND";
    }

    const [isCheapest, setIsCheapest] = useState(true);
    const testPrices = ["high", "high", "mid", "low", "low", "low", "mid", "mid", "high", "low", "low", "mid", "mid", "mid"];
    const [selectPrice, setSelectPrice] = useState<string | null>(null);


    return (
        <SafeAreaView className="bg-background flex-1">
            {/*contentContainerStyle={{ padding: 20 }}*/}
            <ScrollView contentContainerStyle={{ padding: 20 }} >
                <View className="flex-row justify-between">
                    <View>
                        <Text className='text-textSecondary' style={typography.small}>
                            {currentDateFormatted}</Text>
                        <Text className="text-text" style={typography.h1}>
                            {greeting} </Text>
                    </View>
                    <View className='items-end'>
                        <Text className="text-textSecondary" style={typography.small}>
                            CURRENT LOCATION
                        </Text>
                        <Text className="text-textSecondary" style={typography.small}>
                            DYNAMIC FARE
                        </Text>
                    </View>


                </View>
                <View className='bg-surface rounded-3xl p-5 mt-3' >
                    <View className=' bg-background rounded-full flex-row p-1 '>
                        <Pressable onPress={() => setIsCheapest(true)} className={` flex-1 rounded-full py-4 justify-center items-center ${isCheapest ? 'bg-onPrimary' : ''}`}>
                            {/*</Pressable><Pressable className='bg-onPrimary flex-1 rounded-full py-4 justify-center items-center'>*/}
                            <Text className='text-text' style={typography.button}> Am günstigsten</Text>
                        </Pressable>

                        <Pressable onPress={() => setIsCheapest(false)} className={` flex-1 rounded-full py-4 justify-center items-center ${!isCheapest ? 'bg-onPrimary' : ''}`}>
                            <Text className='text-text' style={typography.button}> Am grünsten</Text>
                        </Pressable>
                    </View>
                    <View className='mt-4'>
                        <Text className='text-text' style={typography.button}>
                            <Text className='text-text' style={typography.number} >1337 </Text>
                            ct/kWh beispiel Text </Text>
                    </View>

                    <View>
                        <Text className='text-textSecondary' style={typography.secondaryLarge}> Am günstingsten dann und dann </Text>

                    </View>
                    <View className='flex-row h-8 rounded-full overflow-hidden '>
                        {/*switch case for the graph mock-up"*/}
                        {testPrices.map((price, index) => {
                            let bgColorClass = '';
                            switch (price) {
                                case "high":
                                    bgColorClass = "bg-priceHigh";
                                    break;
                                case "mid":
                                    bgColorClass = "bg-priceMid";
                                    break;
                                case "low":
                                    bgColorClass = "bg-priceLow";
                                    break;
                                default:
                                    break;
                            }
                            return (
                                <View key={index} className={`flex-1 ${bgColorClass} mr-0.5`}>
                                    <Pressable className="flex-1" onPress={() => setSelectPrice(price)}>

                                    </Pressable>
                                </View>
                            );
                        })}

                    </View>
                    <View className="flex-row justify-between mt-1">
                        <Text className='text-textSecondary' style={typography.secondaryLarge}> jetzt </Text>
                        <Text className='text-textSecondary' style={typography.secondaryLarge}> 14 Uhr </Text>
                        <Text className='text-textSecondary' style={typography.secondaryLarge}> 18 Uhr </Text>
                        <Text className='text-textSecondary' style={typography.secondaryLarge}> 22 Uhr </Text>
                    </View>
                    {/*macht ein kleines menü auf, was der preis zeigt und schließt */}
                    {selectPrice && (
                        <View className="bg-dangerBackground rounded-xl p-2 mt-3 flex-row justify-between items-center">
                            <Text className="text-text" style={typography.h2}>
                                STROMPREIS: {selectPrice.toUpperCase()}
                            </Text>
                            <BrownAppButton className="p-2 bg-dangerText" title='close' onPress={() => setSelectPrice(null)} />

                        </View>
                    )}
                    <View className='mt-3'>
                        <Text className='text-textSecondary' style={typography.secondaryLarge}> Der Preis für morgen kommt ab 14 Uhr. </Text>
                    </View>
                </View>
                <BrownAppButton
                    className='p-2 mb-2 bg-primary' title='+ neues Gerät hinzufügen (führt zu tab Geräte)'
                    onPress={() => navigation.navigate('DeviceForm')}
                />
                {/* dummy data zod schema */}

                {devices.length === 0 ? (
                    <BrownAppButton
                        className='p-4 bg-primary' title=' + neues Gerät hinzufügen (test)'
                        onPress={() => { setDevices([...devices, { id: "1", name: "Washmaschine", peakKW: 1, energyKwH: 1, durationHours: 5 }]) }}
                    />


                ) : (<>
                    {/*text-2xl mt-1 font-extrabold*/}
                    <Text className="text-text" style={typography.h2}>
                        Bestе Zeit für deine Geräte</Text>
                    <View className='bg-surface rounded-3xl p-4 mt-2'>
                        {/*DUMMY DEVICE LIST*/}
                        <View className='flex-row justify-between border-b border-gray-300 py-2'>
                            <View>
                                <Text className='text-text' style={typography.bodyStrong}>
                                    Waschmaschine </Text>
                                <Text className='text-textSecondary' style={typography.secondary}>Start 13:37, spart X.xX€</Text>
                            </View>
                            <View>
                                <Text className='text-text text-3xl font-extrabold'> {">"} </Text>
                            </View>
                        </View>
                        <View className='flex-row justify-between border-b border-gray-300 py-2'>
                            <View>
                                <Text className='text-text' style={typography.bodyStrong}>
                                    Geschirrspüler </Text>
                                <Text className='text-textSecondary' style={typography.secondary}>Start 13:37, spart X.xX€</Text>
                            </View>
                            <View>
                                <Text className='text-text text-3xl font-extrabold'> {">"} </Text>
                            </View>
                        </View>
                        <View className='flex-row justify-between py-2'>
                            <View>
                                <Text className='text-text' style={typography.bodyStrong}>
                                    Warmwasser-Boiler</Text>
                                <Text className='text-textSecondary' style={typography.secondary}>Start 13:37, spart X.xX€</Text>
                            </View>
                            <View>
                                <Text className='text-text text-3xl font-extrabold'> {">"} </Text>
                            </View>
                        </View>
                        <BrownAppButton className='p-4 bg-primary' title="nulify deviceArray" onPress={() => { setDevices([]) }} />
                    </View>
                </>
                )}

                <View className=' bg-dangerBackground rounded-3xl p-8 mt-2'>
                    <View className='flex-row justify-between py-2'>
                        <View className='flex-1 mr-2'>
                            <Text className='text-text font-bold'>Alle drei um 12:00?
                                <Text className='text-text font-normal'> Dann laufen bis zu 6,0 kW gleichzeitig.</Text> </Text>
                        </View>
                        <BrownAppButton className="p-4 w-full bg-dangerText" title='Plan erstellen' onPress={() => alert("Wir machen den Plan!")} />
                    </View>

                </View>

            </ScrollView >

        </SafeAreaView >
    );
}

