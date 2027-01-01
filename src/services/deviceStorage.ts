import AsyncStorage from '@react-native-async-storage/async-storage';
import { deviceSchema, type Device } from '@/models/device';

//habe die DEVICE_PREFIX-Konstante in ./src/services/storageKeys.ts eingebündelt
import { STORAGE_KEYS } from './storageKeys';
//const DEVICE_PREFIX = '@wattalytics/device/';

export class DeviceNotFoundError extends Error {
  constructor(public readonly id: string) {
    super(`DEVICE NOT FOUND: ${id}`);
    this.name = 'DeviceNotFoundError';
  }
}

function deviceKey(id: string): string {
  return STORAGE_KEYS.DEVICE_PREFIX + deviceSchema.shape.id.parse(id);
}

function parseDevice(key: string, value: string): Device {
  const device = deviceSchema.parse(JSON.parse(value));
  if (deviceKey(device.id) !== key) {
    throw new Error(`Device ID does not match storage key: ${key}`);
  }
  return device;
}

export async function getDevice(id: string): Promise<Device | null> {
  const key = deviceKey(id);
  const value = await AsyncStorage.getItem(key);
  return value === null ? null : parseDevice(key, value);
}

export async function getDevices(): Promise<Device[]> {
  const keys = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(STORAGE_KEYS.DEVICE_PREFIX));
  const entries = await AsyncStorage.multiGet(keys);
  return entries.map(([key, value]) => {
    if (!value) {
      throw new DeviceNotFoundError(key);
    }
    return parseDevice(key, value);
  });
}

export async function createDevice(device: Device): Promise<void> {
  const validatedDevice = deviceSchema.parse(device);
  const key = deviceKey(validatedDevice.id);

  await AsyncStorage.setItem(key, JSON.stringify(validatedDevice));
}

export async function updateDevice(
  id: string,
  changes: Partial<Omit<Device, 'id'>>
): Promise<void> {
  const device = await getDevice(id);

  if (!device) {
    throw new DeviceNotFoundError(id);
  }

  const updatedDevice = deviceSchema.parse({ ...device, ...changes, id: device.id });
  await AsyncStorage.setItem(deviceKey(updatedDevice.id), JSON.stringify(updatedDevice));
}

export async function deleteDevice(id: string): Promise<void> {
  await AsyncStorage.removeItem(deviceKey(id));
}
