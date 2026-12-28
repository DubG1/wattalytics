// Eine Vorlage hat dieselben vier Felder wie das Formular, auch als Text mit Komma
export type DeviceTemplate = {
  name: string;
  energyKwH: string;
  durationHours: string;
  peakKW: string;
};

// Schätzwerte aus dem Design, jederzeit änderbar!
export const DEVICE_TEMPLATES: DeviceTemplate[] = [
  { name: 'Waschmaschine', energyKwH: '1,2', durationHours: '2', peakKW: '2,0' },
  { name: 'Geschirrspüler', energyKwH: '1,4', durationHours: '3', peakKW: '2,0' },
  { name: 'Wäschetrockner', energyKwH: '1,5', durationHours: '2,5', peakKW: '1,0' },
  { name: 'Warmwasser-Boiler', energyKwH: '4,0', durationHours: '2', peakKW: '2,0' },
  { name: 'Herd/Backrohr', energyKwH: '1,5', durationHours: '1', peakKW: '4,0' },
  { name: 'E-Auto (Wallbox)', energyKwH: '11,0', durationHours: '1', peakKW: '11,0' },
  { name: 'E-Auto (Steckdose)', energyKwH: '11,0', durationHours: '5', peakKW: '2,3' },
];
