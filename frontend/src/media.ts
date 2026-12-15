import AsyncStorage from "@react-native-async-storage/async-storage";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { unique, type Ledger } from "./records";
import type { Values } from "./model";
const prefix = "namo.media.";
export async function storePhoto(uri: string, width: number, height: number) {
  const context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > 900)
    context.resize(width > height ? { width: 900 } : { height: 900 });
  const bitmap = await context.renderAsync();
  try {
    const output = await bitmap.saveAsync({
      format: SaveFormat.JPEG,
      compress: 0.76,
      base64: true,
    });
    if (!output.base64) throw new Error("Photo unavailable");
    const key = prefix + unique();
    await AsyncStorage.setItem(key, "data:image/jpeg;base64," + output.base64);
    return key;
  } finally {
    bitmap.release();
    context.release();
  }
}
export const readPhoto = (key: string) =>
  key.startsWith(prefix) ? AsyncStorage.getItem(key) : Promise.resolve(key);
export function photoKeys(ledger: Ledger, v: Values) {
  return new Set(
    [
      ...ledger.entries.flatMap((e) => Object.values(e.data)),
      ...Object.values(v),
    ].filter((s) => s.startsWith(prefix)),
  );
}
export async function removePhotos(
  previous: Set<string>,
  current: Set<string>,
) {
  const removed = [...previous].filter((k) => !current.has(k));
  if (removed.length) await AsyncStorage.multiRemove(removed);
}
