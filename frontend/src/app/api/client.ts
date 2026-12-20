import * as SecureStore from "expo-secure-store";
import { randomUUID } from "expo-crypto";
import { Platform } from "react-native";
import { baseURL, validServer } from "./config";

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type Body = Record<string, unknown>;
type Tokens = {
  session_id: string;
  access_token: string;
  refresh_token: string;
  user: { id: string };
};
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
const secureKey = "nb.refresh.v1";
let current: Tokens | undefined;
let epoch = 0;
let rotation: Promise<Tokens> | undefined;
let writes = Promise.resolve();
function save(refresh?: string) {
  if (Platform.OS === "web") return Promise.resolve();
  const write = writes
    .catch(() => {})
    .then(() =>
      refresh
        ? SecureStore.setItemAsync(
            secureKey,
            JSON.stringify({ baseURL, refresh }),
            { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY },
          )
        : SecureStore.deleteItemAsync(secureKey),
    );
  writes = write;
  return write;
}
async function send<T>(
  path: string,
  method: Method,
  body?: Body,
  access?: string,
  key?: string,
): Promise<T> {
  if (!validServer)
    throw new ApiError(
      0,
      "CONFIG",
      "Set EXPO_PUBLIC_API_URL to the HTTPS API ending in /v1.",
    );
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(baseURL + "/" + path, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(access ? { Authorization: "Bearer " + access } : {}),
        ...(key ? { "Idempotency-Key": key } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 204) return undefined as T;
    const reply = await res.json().catch(() => null);
    if (!res.ok || !reply || !("data" in reply))
      throw new ApiError(
        res.status,
        reply?.error?.code || "SERVER",
        reply?.error?.message || "The server could not complete this request.",
      );
    return reply.data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(
      0,
      "NETWORK",
      "Cannot reach the server. Check your connection.",
    );
  } finally {
    clearTimeout(timeout);
  }
}
function assertCurrent(stamp: number) {
  if (epoch !== stamp) throw new ApiError(401, "CHANGED", "Session changed.");
}
async function accept(tokens: Tokens, stamp: number) {
  assertCurrent(stamp);
  if (!tokens?.user?.id || !tokens.access_token || !tokens.refresh_token)
    throw new Error("Invalid session response.");
  await save(tokens.refresh_token);
  assertCurrent(stamp);
  current = tokens;
  return tokens;
}
export async function restore() {
  if (Platform.OS === "web") return;
  const raw = await SecureStore.getItemAsync(secureKey);
  if (!raw) return;
  const data = JSON.parse(raw);
  if (data.baseURL !== baseURL || !data.refresh) return;
  const tokens = await rotate(data.refresh);
  return tokens.user.id;
}
function rotate(refresh: string) {
  const stamp = epoch;
  if (!rotation) {
    const job = send<Tokens>("auth/refresh", "POST", { refresh_token: refresh })
      .then((t) => accept(t, stamp))
      .catch(async (e) => {
        if (stamp === epoch && e instanceof ApiError && e.status === 401) {
          current = undefined;
          epoch++;
          await save();
        }
        throw e;
      })
      .finally(() => {
        if (rotation === job) rotation = undefined;
      });
    rotation = job;
  }
  return rotation;
}
export async function signIn(path: string, body: Body) {
  const stamp = ++epoch;
  rotation = undefined;
  const tokens = await send<Tokens>(path, "POST", body);
  return (await accept(tokens, stamp)).user.id;
}
export function unauthenticated<T>(path: string, body: Body) {
  return send<T>(path, "POST", body);
}
export function accountId() {
  return current?.user.id;
}
export function sessionId() {
  return current?.session_id;
}
export async function logout() {
  const stamp = epoch;
  try {
    if (current) await request("auth/logout", "POST");
  } finally {
    if (stamp === epoch) {
      epoch++;
      current = undefined;
      rotation = undefined;
      await save();
    }
  }
}
export async function request<T>(
  path: string,
  method: Method = "GET",
  body?: Body,
): Promise<T> {
  const original = current,
    stamp = epoch;
  if (!original) throw new ApiError(401, "SIGNED_OUT", "Please sign in again.");
  const key = method === "POST" ? randomUUID() : undefined;
  const run = async (token: string) => {
    const result = await send<T>(path, method, body, token, key);
    assertCurrent(stamp);
    return result;
  };
  try {
    return await run(original.access_token);
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      error.status !== 401 ||
      ![
        "INVALID_ACCESS_TOKEN",
        "AUTHENTICATION_REQUIRED",
        "SESSION_INACTIVE",
      ].includes(error.code) ||
      epoch !== stamp
    )
      throw error;
    const next =
      current === original ? await rotate(original.refresh_token) : current;
    assertCurrent(stamp);
    if (!next) throw error;
    return run(next.access_token);
  }
}
