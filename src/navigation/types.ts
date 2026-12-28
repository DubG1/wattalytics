// Alle Screens im Stack und ihre Parameter
export type RootStackParamList = {
  Tabs: undefined;
  DeviceForm: { deviceId?: string } | undefined; // ohne ID = neues Gerät, mit ID = bearbeiten
};
