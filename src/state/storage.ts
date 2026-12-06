import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_DATA, hydrate, type AppData } from './model';

const KEY = 'daily-drill:data';

export async function loadData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? hydrate(JSON.parse(raw)) : DEFAULT_DATA;
  } catch {
    return DEFAULT_DATA;
  }
}

export async function saveData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}
