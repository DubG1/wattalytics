import { z } from 'zod';
/**
 * Validierungsschema und Datenmodell für Haushaltsgeräte (User Story 2 & 3).
 */
export const deviceSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, 'Bitte einen Gerätenamen eingeben.'),
  peakKW: z
      .number({ invalid_type_error: 'Bitte eine gültige Zahl für kW eingeben.'})
      .positve('Leistung (kW) muss größer als 0 sein'),
  energyKwH: z
      .number({invalid_type_error: 'Bitte eine gültige Zahl für kWh eingeben.'})
      .positive('Verbrauch (kWh) muss größer als 0 sein.'),
  durationHours: z
      .number({ invalid_type_error: 'Bitte eine gültige Laufzeit eingeben.' })
      .positive('Laufzeit muss größer als 0 sein.'),
});

export type Device = z.infer<typeof deviceSchema>;

