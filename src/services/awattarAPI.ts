import { z } from 'zod';

/**
 * Zod-Schema für einen einzelnen Stunden-Datensatz der aWATTar-API.
 * Validiert Start-/Endzeitpunkt (Unix-Timestamp in ms) sowie den Börsenpreis (in €/MWh).
 * Wird exportiert, damit derselbe Aufbau auch beim Validieren des lokalen Caches genutzt werden kann.
 */
export const awattarEntrySchema = z.object({
    start_timestamp: z.number(),
    end_timestamp: z.number(),
    marketprice: z.number(),
})
/**
 * Zod-Schema für die gesamte API-Antwort von aWATTar ({ data: [...] }).
 * Stellt zur Laufzeit sicher, dass ein gültiges Array aus Stunden-Datensätzen zurückkommt.
 */
export const awattarResponseSchema = z.object({
    data: z.array(awattarEntrySchema),
})

/** TypeScript-Typ eines einzelnen aWATTar-Stundeneintrags, abgeleitet aus dem Schema. */
export type AwattarEntry = z.infer<typeof awattarEntrySchema>;

/**
 * Lädt die stündlichen Börsenstrompreise über die öffentliche aWATTar-API (Österreich).
 * Fragt den Zeitraum ab heute 00:00 Uhr für 48 Stunden ab (heute + ab ca. 14 Uhr auch morgen).
 *
 * @returns Liste aller verfügbaren, mit Zod validierten Stundenpreise (in €/MWh).
 * @throws Fehler bei Netzwerkausfall, ungültigem HTTP-Status oder fehlerhaftem JSON-Format
 *         (wird vom Cache-Service für den Offline-Fallback abgefangen).
 */
export async function fetchAwattarPrices(): Promise<AwattarEntry[]> {
    //Time Range: Von 00:00 Uhr Heute bis zum 48Std in der Zukunft in milliseconds
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const startMS = start.getTime();
    const endMS = startMS + 48 * 60 * 60 * 1000;
    //API-URL mit Start und Ende 
    const url = `https://api.awattar.at/v1/marketdata?start=${startMS}&end=${endMS}`;

    //http request, default 'GET', no method options
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`awattar API ERROR: HTTP ${response.status}`);
    }
    //read the JSON
    const json = await response.json();
    //parse the JSON with the Zod library
    const parsed = awattarResponseSchema.parse(json);
    return parsed.data;

}

/**
 * Berechnet aus dem rohen aWATTar-Börsenpreis den geschätzten Endpreis für Haushalte.
 * Formel: ((Börsenpreis / 10) + Aufschlag + Netzentgelt [6 ct] + Steuern [3 ct]) * 1,2 (20 % USt).
 *
 * @param marketpriceEurPerMwh - Börsenpreis in €/MWh (wird durch 10 in ct/kWh umgerechnet).
 * @param aufschlagCt - Anbieter-Aufschlag in ct/kWh (Standardwert: 1,5 ct/kWh).
 * @returns Geschätzter Brutto-Endpreis in ct/kWh, auf eine Nachkommastelle gerundet und mindestens 0.
 */
export function calculateEndPrice(marketpriceEurPerMwh: number, aufschlagCt = 1.5): number {
    const result = ((marketpriceEurPerMwh / 10) + aufschlagCt + 6 + 3) * 1.2;
    return Math.max(0, Math.round(result * 10) / 10);
}
/**
 * Ordnet einem geschätzten Endpreis die passende Preisstufe für die Farbcodierung zu.
 * Feste Grenzen: <= 25 ct = 'low' (Grün), <= 31 ct = 'mid' (Gelb), > 31 ct = 'high' (Rot).
 *
 * @param priceCt - Berechneter Endpreis in ct/kWh.
 * @returns Preisstufe ('low' | 'mid' | 'high') für die grafische Darstellung.
 */
export function getPriceLevel(priceCt: number): 'low' | 'mid' | 'high' {
    if (priceCt <= 25) {
        return "low";
    } else if (priceCt <= 31) {
        return "mid";
    } else {
        return "high";
    }
}