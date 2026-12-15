import AsyncStorage from "@react-native-async-storage/async-storage";
import { persisted, type Values } from "../../model";
import { empty, migrate } from "../../records";
import type { LocalSnapshot } from "./actions";

const key = "namo.native.v1";

export async function readLocalSnapshot(): Promise<LocalSnapshot> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return { v: {}, sessions: [], ledger: empty };
  const parsed = JSON.parse(raw);
  if (
    !parsed?.v ||
    typeof parsed.v !== "object" ||
    Array.isArray(parsed.v) ||
    !Array.isArray(parsed.sessions)
  ) {
    throw new Error("Invalid local snapshot");
  }
  const values = Object.fromEntries(
    Object.entries(parsed.v).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  ) as Values;
  const ledger = parsed.ledger ?? migrate(values);
  if (!Array.isArray(ledger.entries) || !Array.isArray(ledger.notices)) {
    throw new Error("Invalid local records");
  }
  return { v: persisted(values), sessions: parsed.sessions, ledger };
}

export function writeLocalSnapshot(json: string): Promise<void> {
  return AsyncStorage.setItem(key, json);
}
