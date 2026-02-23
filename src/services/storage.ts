import AsyncStorage from "@react-native-async-storage/async-storage";

export async function saveJson(key: string, value: any): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function loadJson(key: string): Promise<any> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  return JSON.parse(raw);
}

export async function remove(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
