import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Pressable, Text, ScrollView, FlatList, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

//standard brown button template 
import { BrownAppButton } from '@/components/AppButtons'

//services:
//awattarAPI + caching 
import { getPricesWithCache, PriceLoadResult } from '@/services/priceCacheService';
import { calculateEndPrice, getPriceLevel, AwattarEntry } from '@/services/awattarAPI';

//devices + functionality
import { Device } from '@/models/device'
import { getDevices, deleteDevice } from '@/services/deviceStorage';
import { typography } from '@/lib/theme';

export default function Today() {

    const [isCheapest, setIsCheapest] = useState(true);


    const [devices, setDevices] = useState<Device[]>([]);

    //stores the price for the whole hour
    const [selectedEntry, setSelectedEntry] = useState<AwattarEntry | null>(null);
    //state, that caches the loaded hours - default state -> emtpy array
    const [priceEntries, setPriceEntries] = useState<AwattarEntry[]>([]);
    //boolean state - default state -> true, as we load up as we start the app
    const [isLoadingPrices, setIsLoadingPrices] = useState(true);
    //error state -> used when no connection to internet or no old cached data
    const [priceError, setPriceError] = useState<string | null>(null);
    //a state that saves the source of the data -> "cache", "network" or "offline-fallback"
    const [priceSource, setPriceSource] = useState<PriceLoadResult["source"] | null>(null);
    //state that saves the unix timestamp of last refresh
    const [lastFetchedAt, setLastFetchedAt] = useState<number | null>(null);
    //state that shows the info window
    const [showPriceInfo, setShowPriceInfo] = useState(false);


    /**
     * Formatiert einen Unix-Zeitstempel (in Millisekunden) als Uhrzeit im Format „HH:MM“
     * für die österreichische Zeitzone (`Europe/Vienna`).
     *
     * @param timestampMS - Zeitstempel in Unix-Millisekunden (z. B. `start_timestamp` von aWATTar).
     * @returns Formatierte Uhrzeit als String (z. B. `"14:00"`).
     */
    function formatTime(timestampMS: number): string {
        return new Date(timestampMS).toLocaleTimeString("de-DE",
            {
                hour: "2-digit",
                minute: "2-digit",
                timeZone: "Europe/Vienna"
            });
    };
    const nowMS = Date.now();
    const todayDateString = new Date(nowMS).toLocaleDateString("de-DE",
        {
            timeZone: "Europe/Vienna",
        }
    );
    // Filtert aus allen geladenen Einträgen nur die Stunden von heute (AT-Zeit)
    const todayEntries = priceEntries.filter((entry) => {
        const entryDateString = new Date(entry.start_timestamp).toLocaleDateString("de-DE", {
            timeZone: "Europe/Vienna",
        });
        return entryDateString === todayDateString;
    });
    // Endzeitpunkt der letzten Stunde von heute (Fallback: Infinity, falls noch leer)
    const lastTodayEnd = todayEntries.length > 0
        ? todayEntries[todayEntries.length - 1].end_timestamp
        : Infinity;
    // Prüft, ob bereits mindestens ein Stundenpreis für morgen vorliegt
    const hasTomorrowPrices = priceEntries.some(
        (entry) => entry.start_timestamp >= lastTodayEnd
    );
    // Sucht den Stundeneintrag, in dem die aktuelle Uhrzeit liegt
    const currentEntry = priceEntries.find((entry) => nowMS >= entry.start_timestamp && nowMS < entry.end_timestamp);
    // Berechneter Brutto-Endpreis (ct/kWh) für die aktuelle Stunde
    const currentPriceCt = currentEntry ? calculateEndPrice(currentEntry.marketprice) : null;
    // Reiner Netto-Börsenpreis (ct/kWh) der aktuellen Stunde für die Preis-Info
    const currentSpotCt = currentEntry ? currentEntry.marketprice / 10 : null;
    // Ampel-Preisstufe ("low" | "mid" | "high") der aktuellen Stunde
    const currentLevel = currentPriceCt !== null ? getPriceLevel(currentPriceCt) : null;
    // Zuordnung der Preisstufen zu deutschen UI-Texten
    const levelLabels = {
        low: "günstig",
        mid: "mittel",
        high: "teuer"
    };
    const currentLevelLabel = currentLevel ? levelLabels[currentLevel] : "";
    // Berechneter Brutto-Endpreis (ct/kWh) der im Balken angetippten Stunde
    const selectedPriceCt = selectedEntry ? calculateEndPrice(selectedEntry.marketprice) : null;
    // Ampel-Preisstufe ("low" | "mid" | "high") der angetippten Stunde
    const selectedLevel = selectedPriceCt !== null ? getPriceLevel(selectedPriceCt) : null;

    //takes only remaining hours into account
    const upcomingToday = todayEntries.filter((entry) => entry.end_timestamp > nowMS);
    /**
  * Findet das günstigste zusammenhängende 2-Stunden-Zeitfenster innerhalb der übergebenen Einträge
  * (Sliding-Window über jeweils zwei aufeinanderfolgende Stunden).
  *
  * @param entries - Sortierte Liste der noch verbleibenden Stundenpreise für heute.
  * @returns Objekt mit Start-/Endzeitpunkt (Unix-ms) und dem niedrigsten Endpreis (`minPriceCt`)
  *          im Fenster, oder `null`, falls weniger als 2 Stunden verfügbar sind.
  */
    function findCheapest2hWindow(entries: AwattarEntry[]) {
        if (entries.length < 2) {
            return null;
        }
        let bestSum = Infinity;
        let bestIndex = 0;
        for (let i = 0; i < entries.length - 1; i++) {
            const sum = entries[i].marketprice + entries[i + 1].marketprice;
            if (sum < bestSum) {
                bestSum = sum;
                bestIndex = i;
            }
        }
        const first = entries[bestIndex];
        const second = entries[bestIndex + 1];
        const firstPrice = calculateEndPrice(first.marketprice);
        const secondPrice = calculateEndPrice(second.marketprice);
        return {
            start: first.start_timestamp,
            end: second.end_timestamp,
            minPriceCt: Math.min(firstPrice, secondPrice)
        }
    };
    const cheapestWindow = findCheapest2hWindow(upcomingToday);
    /**
     * Lädt die stündlichen Strompreise über den Cache-Service und aktualisiert
     * die zugehörigen UI-Zustände (Preisdaten, Datenquelle, Abrufzeitpunkt, Lade- und Fehlerstatus).
     *
     * @param forceRefresh - Bei `true` wird der lokale Cache übersprungen und ein frischer
     *                       API-Abruf erzwungen (z. B. über den „Aktualisieren“-Button).
     */
    async function loadPrices(forceRefresh = false) {
        setIsLoadingPrices(true);
        setPriceError(null);

        try {
            const result = await getPricesWithCache(forceRefresh);
            setPriceEntries(result.entries);
            setPriceSource(result.source);
            setLastFetchedAt(result.fetchedAt);

        } catch (error) {
            console.error("Preise laden: ", error);
            setPriceError(error instanceof Error ? error.message : "Fehler beim Laden der Strompreise.");
        }
        finally {
            setIsLoadingPrices(false);
        }
    }
    const lastUpdatedText = lastFetchedAt !== null
        ? new Date(lastFetchedAt).toLocaleTimeString("de-DE",
            {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            })
        : "";

    useEffect(() => {
        loadPrices(false)
    }
        , []);

    /** 
     * Lädt alle Geräte und setzt den Status.
     * @USECALLBACK führt die Funktion nicht aus, 
     * sondern merkt sie sich: [] = bei jedem Rendern dieselbe
     * @COPY DIRECTLY OVER FROM Devices.tsx)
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

    /**
     * Rendert ein einzelnes interaktives Stundensegment für die heutige Preisgrafik.
     * Ordnet dem berechneten Endpreis die Ampelfarbe zu, markiert aktuelle und ausgewählte
     * Stunden per Rahmen und setzt beim Antippen den Detail-Eintrag (`selectedEntry`).
     *
     * @param entry - Validierter aWATTar-Stundeneintrag für den jeweiligen Zeitraum.
     * @returns Ein anklickbares Balkensegment (`View` mit `Pressable`) für die Grafik.
     */
    function renderPriceSegment(entry: AwattarEntry) {
        const priceCt = calculateEndPrice(entry.marketprice);
        const level = getPriceLevel(priceCt);
        const isCurrentHour = currentEntry?.start_timestamp === entry.start_timestamp;
        const isSelected = selectedEntry?.start_timestamp === entry.start_timestamp;

        let bgColorClass = "";
        switch (level) {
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
        const borderClass = isCurrentHour
            ? "border-2 border-text "
            : isSelected
                ? "border-2 border-black "
                : "";

        return (
            <View
                key={entry.start_timestamp}
                className={`flex-1 ${bgColorClass} ${borderClass}`}
            >
                <Pressable
                    className="flex-1"
                    onPress={() => setSelectedEntry(entry)}
                />
            </View>
        );
    }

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
                    <View className="mt-4 flex-row items-center justify-between">
                        <Text className='text-text' style={typography.button}>
                            <Text className='text-text' style={typography.number}>
                                {currentPriceCt?.toFixed(1).replace(".", ",") ?? "--"}{" "}
                            </Text>
                            ct/kWh jetzt{currentLevelLabel ? `, ${currentLevelLabel}` : ""}
                            <Pressable
                                className="w-7 h-7 rounded-full bg-background border border-border items-center justify-center"
                                onPress={() => setShowPriceInfo((prev) => !prev)}>
                                <Text className="text-text font-bold"
                                    style={typography.small}>{showPriceInfo ? "✕" : "i"}</Text>
                            </Pressable>
                        </Text>
                    </View>
                    {/*                   ===============REPLACED WITH MODAL=====================
                     {showPriceInfo && (<View className="bg-background rounded-2xl p-3 mt-2 mb-2 gap-1">
                        <Text className="text-text" style={typography.bodyStrong}>So wird der Endpreis geschätzt:</Text>
                        <Text className="text-textSecondary" style={typography.small}>
                            • Börsenpreis (aWATTar):{" "}
                            {currentSpotCt !== null
                                ? `${currentSpotCt.toFixed(1).replace(".", ",")} ct/kWh`
                                : "--"}
                        </Text>
                        <Text className="text-textSecondary" style={typography.small}>
                            • Anbieter-Aufschlag (Standard): +1,5 ct/kWh
                        </Text>
                        <Text className="text-textSecondary" style={typography.small}>
                            • Netzentgelt (AT-Schätzung): +6,0 ct/kWh
                        </Text>
                        <Text className="text-textSecondary" style={typography.small}>
                            • Steuern & Abgaben: +3,0 ct/kWh
                        </Text>
                        <Text className="text-textSecondary" style={typography.small}>
                            • Umsatzsteuer: +20 %
                        </Text>
                        <Text className="text-textSecondary" style={typography.small}>
                            <Text className="text-text mt-1" style={typography.small}>
                                (Börse + 1,5 + 6,0 + 3,0) × 1,20 ≈ {currentPriceCt?.toFixed(1).replace(".", ",") ?? "--"} ct/kWh
                            </Text>
                        </Text>
                        <Text className="text-textSecondary mt-1" style={typography.small}>
                            Hinweis: Schätzwert für Österreich. Exakte Netzentgelte hängen von deinem Netzbetreiber ab.
                        </Text>
                    </View>)}*/}

                    <Modal
                        visible={showPriceInfo}
                        transparent={true}
                        animationType="fade"
                        statusBarTranslucent={true}
                        //navigationBarTranslucent={true}
                        onRequestClose={() => setShowPriceInfo(false)}
                    >
                        <View className="flex-1 justify-center items-center px-5">
                            {/* click outside of the box will close it*/}
                            <Pressable
                                className="absolute inset-0 bg-black/50"
                                onPress={() => setShowPriceInfo(false)}
                            />
                            {/* the pop-up modal */}
                            <View className="w-full bg-surface rounded-3xl p-5 gap-1.5">
                                <Text className="text-text mb-1" style={typography.bodyStrong}>
                                    So wird der Endpreis geschätzt
                                </Text>

                                <Text className="text-textSecondary" style={typography.small}>
                                    • Börsenpreis (aWATTar):{" "}
                                    {currentSpotCt !== null
                                        ? `${currentSpotCt.toFixed(1).replace(".", ",")} ct/kWh`
                                        : "--"}
                                </Text>
                                <Text className="text-textSecondary" style={typography.small}>
                                    • Anbieter-Aufschlag (Standard): +1,5 ct/kWh
                                </Text>
                                <Text className="text-textSecondary" style={typography.small}>
                                    • Netzentgelt (AT-Schätzung): +6,0 ct/kWh
                                </Text>
                                <Text className="text-textSecondary" style={typography.small}>
                                    • Steuern & Abgaben: +3,0 ct/kWh
                                </Text>
                                <Text className="text-textSecondary" style={typography.small}>
                                    • Umsatzsteuer: +20 %
                                </Text>

                                <Text className="text-text mt-2" style={typography.small}>
                                    (Börse + 1,5 + 6,0 + 3,0) × 1,20 ≈{" "}
                                    {currentPriceCt?.toFixed(1).replace(".", ",") ?? "--"} ct/kWh
                                </Text>

                                <Text className="text-textSecondary mt-1 mb-3" style={typography.small}>
                                    Hinweis: Schätzwert für Österreich. Exakte Netzentgelte hängen vom Netzbetreiber ab.
                                </Text>

                                <BrownAppButton
                                    className="py-3"
                                    title="Verstanden"
                                    onPress={() => setShowPriceInfo(false)}
                                />
                            </View>
                        </View>
                    </Modal>
                    <View>
                        <Text className='text-textSecondary' style={typography.secondary}>
                            {cheapestWindow
                                ? `Am günstigsten: ${formatTime(cheapestWindow.start)} – ${formatTime(cheapestWindow.end)} Uhr, ab ${cheapestWindow.minPriceCt.toFixed(1).replace(".", ",")} ct/kWh`
                                : !isLoadingPrices
                                    ? "Heute kein 2-Stunden-Fenster mehr verfügbar."
                                    : ""}
                        </Text>
                    </View>
                    <View className='flex-row h-8 rounded-full overflow-hidden gap-0.5'>
                        {todayEntries.map(renderPriceSegment)}
                    </View>
                    <View className="flex-row justify-between mt-1">
                        <Text className='text-textSecondary' style={typography.small}> 00 Uhr </Text>
                        <Text className='text-textSecondary' style={typography.small}> 06 Uhr </Text>
                        <Text className='text-textSecondary' style={typography.small}> 12 Uhr </Text>
                        <Text className='text-textSecondary' style={typography.small}> 18 Uhr </Text>
                        <Text className='text-textSecondary' style={typography.small}> 24 Uhr </Text>
                    </View>
                    {/*macht ein kleines menü auf, was der preis zeigt und schließt */}
                    {selectedEntry && selectedPriceCt !== null && selectedLevel && (
                        <View className="bg-background rounded-xl p-2 mt-3 flex-row justify-between items-center">
                            <Text className="text-text" style={typography.small}>
                                {formatTime(selectedEntry.start_timestamp)} – {formatTime(selectedEntry.end_timestamp)} Uhr
                            </Text>
                            <Text className="text-text text-xs" style={typography.small}>
                                {selectedPriceCt.toFixed(1).replace(".", ",")} ct/kWh ({levelLabels[selectedLevel]})
                            </Text>
                            <BrownAppButton className="p-2 " title='close' onPress={() => setSelectedEntry(null)} />

                        </View>
                    )}

                    <Text className='text-textSecondary' style={typography.small}>
                        {hasTomorrowPrices
                            ? "Preise für morgen sind bereits verfügbar."
                            : "Der Preis für morgen kommt ab 14 Uhr."}
                    </Text>
                    <View className="mt-3 gap-2">
                        {isLoadingPrices &&
                            <Text className='text-textSecondary' style={typography.secondaryLarge}>Lade Strompreise...
                            </Text>}
                        {priceError &&
                            <Text className='text-dangerText' style={typography.secondaryLarge}>{priceError}
                            </Text>}

                        {!isLoadingPrices && !priceError &&
                            (<Text className='text-textSecondary' style={typography.secondaryLarge}>{priceSource === "offline-fallback"
                                ? `Offline – Stand: ${lastUpdatedText} (${priceEntries.length} Std.)`
                                : `Aktualisiert (${priceSource}): ${lastUpdatedText} (${priceEntries.length} Std.)`}
                            </Text>)}
                        <BrownAppButton className='py-3' title='Aktualisieren'
                            onPress={() => loadPrices(true)}
                            disabled={isLoadingPrices} />
                    </View>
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
                            className='p-2 mb-2 mt-3' title='+ neues Gerät hinzufügen'
                            onPress={() => navigation.navigate('DeviceForm')}
                        />
                        <View className=' bg-dangerBackground rounded-3xl p-8 mt-2'>
                            <View className='flex-row justify-between py-2'>
                                <View className='flex-1 mr-2'>
                                    <Text className='text-text font-bold'>Alle drei um 12:00?
                                        <Text className='text-text font-normal'> Dann laufen bis zu 6,0 kW gleichzeitig.</Text> </Text>
                                </View>
                                <BrownAppButton className="p-4 w-full " title='Plan erstellen' onPress={() => alert(`BALD MACHEN WIR DES AUCH NOCH ${navigation.navigate('Plan')}`)} />
                            </View>
                        </View>
                    </>
                )}
            </ScrollView >
        </SafeAreaView >
    );
}

