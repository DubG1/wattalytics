import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "./storageKeys";
import { z } from "zod";
import { awattarEntrySchema, fetchAwattarPrices, AwattarEntry } from "./awattarAPI";

/**
 * Gültigkeitsdauer (Time To Live) des lokalen Preis-Caches in Millisekunden (1 Stunde).
 * Schützt vor dem täglichen aWATTar-Rate-Limit (max. 100 Anfragen/Tag).
 */
const CACHE_TTL_MS = 60 * 60 * 1000;

/**
 * Zod-Schema für den gespeicherten Cache-Umschlag („Envelope“) in AsyncStorage.
 * Speichert neben den rohen aWATTar-Einträgen auch den Zeitstempel des letzten Abrufs.
 */
export const cachedPricesEnvelopeSchema = z.object({
    fetchedAt: z.number(),
    entries: z.array(awattarEntrySchema),
})
/** TypeScript-Typ des lokal gespeicherten Cache-Umschlags, abgeleitet aus dem Schema. */
export type CachedPricesEnvelope = z.infer<typeof cachedPricesEnvelopeSchema>;

/**
 * Strukturierte Rückgabe des Preis-Services an die UI.
 * Enthält die Stundenpreise, den Zeitstempel des Abrufs sowie die Datenquelle
 * ("cache" | "network" | "offline-fallback")  für Status- und Offline-Hinweise.
 */
export type PriceLoadResult = {
    fetchedAt: number,
    entries: AwattarEntry[],
    source: "cache" | "network" | "offline-fallback",
}
/**
 * Prüft, ob die lokal zwischengespeicherten Preise noch innerhalb der TTL (1 Stunde) liegen.
 *
 * @param envelope - Der gelesene Cache-Umschlag mit Abrufzeitpunkt (`fetchedAt`).
 * @returns `true`, wenn der Cache noch aktuell ist; sonst `false`.
 */
export function isCacheFresh(envelope: CachedPricesEnvelope): boolean {
    const cacheAge = Date.now() - envelope.fetchedAt;
    return cacheAge < CACHE_TTL_MS;
    //return Date.now() - envelope.fetchedAt;
}

/**
 * Liest den gespeicherten Preis-Cache aus AsyncStorage und validiert ihn mit Zod.
 * Gibt bei leerem Speicher oder beschädigtem JSON sicher `null` zurück, statt abzustürzen.
 *
 * @returns Der validierte Cache-Umschlag oder `null`, falls keine gültigen Daten vorliegen.
 */
export async function readPricesFromCache(): Promise<CachedPricesEnvelope | null> {
    try {
        const rawJSON = await AsyncStorage.getItem(STORAGE_KEYS.PRICES_CACHE);
        if (!rawJSON) {
            return null;
        } else {
            const parsedJSON = JSON.parse(rawJSON);
            return cachedPricesEnvelopeSchema.parse(parsedJSON);
        }
    } catch (error) {
        console.warn('Corrupted cache ignored:', error);
        return null;
    }
}
/**
 * Speichert frisch abgerufene aWATTar-Preise zusammen mit dem Abrufzeitpunkt als JSON im lokalen Speicher.
 * Fehler beim Schreiben werden nur geloggt, damit die aktuellen Daten trotzdem angezeigt werden können.
 *
 * @param entries - Liste der validierten aWATTar-Stundeneinträge.
 * @param fetchedAt - Zeitstempel des Abrufs in Unix-Millisekunden (`Date.now()`).
 */
export async function savePricesToCache(
    entries: AwattarEntry[],
    fetchedAt: number
): Promise<void> {
    try {
        const envelope: CachedPricesEnvelope = {
            fetchedAt,
            entries
        }
        const stringJSON = JSON.stringify(envelope);
        await AsyncStorage.setItem(STORAGE_KEYS.PRICES_CACHE, stringJSON);
    } catch (error) {
        console.error('Failed to save prices cache:', error);
    }
}

/**
 * Lädt Strompreise nach der Strategie „Cache-First mit Offline-Fallback“.
 * 1. Liegt ein aktueller Cache vor und wird kein Neuladen erzwungen, werden lokale Daten geliefert (Cache Hit).
 * 2. Andernfalls werden neue Preise über die aWATTar-API geladen und im Cache gespeichert (Cache Miss).
 * 3. Bei Netzwerkfehler wird – falls vorhanden – der ältere Cache als Offline-Fallback zurückgegeben.
 *
 * @param forceRefresh - Bei "true" wird der Cache übersprungen und ein frischer API-Abruf erzwungen (z. B. per Button XxxxXX).
 * @returns Ergebnisobjekt mit Stundenpreisen, Abrufzeitpunkt und Datenquelle (`source`).
 * @throws Fehler mit verständlicher Meldung, wenn weder Internetverbindung noch gespeicherte Daten existieren.
 */
export async function getPricesWithCache(forceRefresh = false): Promise<PriceLoadResult> {
    const cached = await readPricesFromCache();

    //CACHE-HIT
    if (cached && !forceRefresh && isCacheFresh(cached)) {
        console.log("[Cache] HIT — using local data");
        return {
            entries: cached.entries,
            fetchedAt: cached.fetchedAt,
            source: "cache",
        }
    }
    //CACHE-MISS oder NEULADEN
    try {
        console.log("[Cache] MISS — fetching from API...");
        const freshEntries = await fetchAwattarPrices();
        const now = Date.now();
        await savePricesToCache(freshEntries, now);
        return {
            entries: freshEntries,
            fetchedAt: now,
            source: "network",
        }
    } catch (networkError) {
        console.warn('[Cache] Network failed:', networkError);

        //OFFLINE-FALLBACK (zeigt ältere Preise anstatt APP-CRASH)
        if (cached) {
            return {
                entries: cached.entries,
                fetchedAt: cached.fetchedAt,
                source: "offline-fallback",
            }
        }
        throw new Error("Keine Internetverbindung und keine gespeicherten Preise verfügbar.");
    }
}
