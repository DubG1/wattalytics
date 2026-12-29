import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Pressable, Text, Image, ScrollView, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
//standard 
import { BrownAppButton } from '@/components/AppButtons'
//test

import { typography } from '@/lib/theme';
import { Device } from '@/models/device'
import { getDevices, deleteDevice } from '@/services/deviceStorage';
import { fetchAwattarPrices, calculateEndPrice, getPriceLevel } from '@/services/awattarAPI';

export default function Today() {

    async function handleTestApi() {
        try {
            const prices = await fetchAwattarPrices();
            const first = prices[1];
            const endPrice = calculateEndPrice(first.marketprice);
            console.log('Number of hours:', prices.length);
            console.log('First hour:', new Date(first.start_timestamp).toLocaleString('de-DE'));
            console.log('End price:', endPrice, 'ct/kWh | Ниво:', getPriceLevel(endPrice));
        } catch (error) {
            console.error('ERROR:', error);
        }
    }


    const [devices, setDevices] = useState<Device[]>([])

    /** 
     *  Lädt alle Geräte und setzt den Status.
     *  useCallback führt die Funktion nicht aus, 
     * sondern merkt sie sich: [] = bei jedem Rendern dieselbe
     * (COPY DIRECTLY OVER FROM Devices.tsx)
     */
    const loadData = useCallback(async () => {
        try {
            const list = await getDevices();
            list.sort((a, b) => a.name.localeCompare(b.name));
            setDevices(list);
        } catch (error) {
            console.error('Geräte laden:', error);
        }
    }, []);
    // Läuft jedes Mal, wenn der Screen sichtbar wird, damit neue Geräte sofort erscheinen
    useFocusEffect(
        // Ohne useCallback: laden → neu rendern → neue Funktion → Effekt lädt wieder → Endlosschleife
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    //TEST FUNCTION
    //deletes ALL displayed devices in the TODAY screen
    async function handleDeleteAll() {
        try {
            for (const device of devices) {
                await deleteDevice(device.id);
            }
            await loadData();
        } catch (error) {
            console.error('Geräte entfernen:', error);
        }
    }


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
                            <BrownAppButton className="p-2 " title='close' onPress={() => setSelectPrice(null)} />

                        </View>
                    )}
                    <View className='mt-3'>
                        <Text className='text-textSecondary' style={typography.secondaryLarge}> Der Preis für morgen kommt ab 14 Uhr. </Text>
                    </View>
                    <BrownAppButton className="p-2 my-2" title="Test aWATTar API" onPress={handleTestApi} />
                </View>

                {/**Interaktion zwischen den Tabs Today and Devices
                 * if no devices -> button: + erstes Gerät hinzufügen
                 * if >= 1 devices -> buttons: + neues Gerät hinzufügen (-> Geräte) & Geräte entfernen
                */}
                {devices.length === 0 ? (
                    <BrownAppButton
                        className="p-2 mb-2"
                        title="+ erstes Gerät hinzufügen"
                        onPress={() => navigation.navigate('DeviceForm')}
                    />
                ) : (
                    <>
                        <Text className="text-text mt-4" style={typography.h2}>
                            Beste Zeit für deine Geräte
                        </Text>
                        {/* die Flatlist aus device.tsx hier umfunktioniert */}
                        <FlatList
                            className="grow-0 rounded-3xl bg-surface px-4 mt-2"
                            data={devices}
                            scrollEnabled={false}
                            keyExtractor={(device) => device.id}
                            ItemSeparatorComponent={() => <View className="h-px bg-border" />}
                            renderItem={({ item }) => (
                                <Pressable
                                    className="flex-row items-center justify-between py-3 active:opacity-60"
                                    onPress={() => navigation.navigate('DeviceForm', { deviceId: item.id })}
                                >
                                    <View>
                                        <Text className="text-text" style={typography.bodyStrong}>
                                            {item.name}
                                        </Text>
                                        <Text className="text-textSecondary" style={typography.secondary}>
                                            Start 13:37, spart X.xX€
                                        </Text>
                                    </View>

                                    <Text className="text-text text-3xl font-extrabold">{'>'}</Text>
                                </Pressable>
                            )}
                        />
                        {/* die 2x zeigen sich nur wenn bereits ein Gerät hinzugefügt ist */}
                        <BrownAppButton
                            className='p-2 mb-2 ' title='+ neues Gerät hinzufügen (-> Geräte)'
                            onPress={() => navigation.navigate('DeviceForm')}

                        />
                        {/* Platzhalter Taste um nur Geräte entfernen zu können */}
                        {/*<BrownAppButton
                            className='p-2 mb-2 ' title='Geräte entfernen'
                            onPress={() => handleDeleteAll()}
                            disabled={false}
                        />*/}
                        <View className=' bg-dangerBackground rounded-3xl p-8 mt-2'>
                            <View className='flex-row justify-between py-2'>
                                <View className='flex-1 mr-2'>
                                    <Text className='text-text font-bold'>Alle drei um 12:00?
                                        <Text className='text-text font-normal'> Dann laufen bis zu 6,0 kW gleichzeitig.</Text> </Text>
                                </View>
                                <BrownAppButton className="p-4 w-full " title='Plan erstellen' onPress={() => alert(`WIR MACHEN DEN PLANN ${navigation.navigate('Plan')}`)} />
                            </View>
                        </View>

                    </>
                )}
            </ScrollView >
        </SafeAreaView >
    );
}

