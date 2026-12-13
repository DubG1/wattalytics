import { z } from 'zod';

/**
 * Validierungsschema und Datenmodell für Tarif- und Haushaltseinstellungen (User Story 1 & 2).
 * DUMMY/STANDARD WERTE UNTEN
 */
export const tariffSettingsSchema = z.object({
    mode: z
        .enum(['dynamic', 'fixed']),                                                        // Tariftyp: dynamisch oder Fixpreis
    aufschlagCt: z
        .number({ invalid_type_error: 'Bitte einen gültigen Aufschlag eingeben.' })
        .min(0, 'Aufschlag darf nicht negativ sein.'),
    fixedPriceCt: z
        .number({ invalid_type_error: 'Bitte einen gültigen Arbeitspreis eingeben.' })
        .positive('Arbeitspreis muss größer als 0 sein.'),
    gridArea: z.string().trim().min(1, 'Bitte einen Netzbereich wählen.'),
    kwLimit: z
        .number({ invalid_type_error: 'Bitte ein gültiges kW-Limit eingeben.' })
        .positive('kW-Limit muss größer als 0 sein.'),
    onboardingDone: z.boolean(),                                                           // false beim Erststart -> zeigt 1-Screen-Dialog (User Story 1)
    wasSkipped: z.boolean(),                                                               // true bei „Überspringen“ -> zeigt Hinweis auf „Heute“
});

export type TariffSettings = z.infer<typeof tariffSettingsSchema>;

/**
 * DUMMY WERTE beim Erststart bzw. bei „Weiß ich nicht / Überspringen“ (User Story 1).
 */
export const DEFAULT_TARIFF_SETTINGS: TariffSettings = {
    mode: 'dynamic',
    aufschlagCt: 1.5,
    fixedPriceCt: 29,
    gridArea: 'Tirol/AT',
    kwLimit: 4.5,
    onboardingDone: false,
    wasSkipped: false,
};