import { useCallback, useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { request, ApiError, type Method, type Body } from "./client";
import { schedule } from "./jobs";
import { invalidate } from "./slice";
import { useApp } from "../../model";
export function message(e: unknown, en: boolean) {
  if (en && e instanceof Error) return e.message;
  if (e instanceof ApiError) {
    if (e.code === "MEDIA_UNAVAILABLE") return "फोटो सेवा सध्या उपलब्ध नाही.";
    if (e.status === 429) return "कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.";
    if (e.status === 403) return "परवानगी नाही किंवा पुन्हा लॉग इन करा.";
    if (e.status === 401) return "प्रवेश तपशील किंवा कोड तपासा.";
    if (e.status === 409) return "माहिती बदलली आहे. पुन्हा तपासा.";
    if (e.status === 422) return "भरलेली माहिती तपासा.";
  }
  return en ? "Please try again." : "कृपया पुन्हा प्रयत्न करा.";
}
export function useResource<T>(path?: string) {
  const dispatch = useAppDispatch();
  const rev = useAppSelector((s) => s.remote.revision);
  const { en } = useApp();
  const [state, set] = useState<{
    path?: string;
    data?: T;
    error?: string;
    status?: number;
  }>({});
  useEffect(() => {
    if (!path) {
      set({});
      return;
    }
    let alive = true;
    set((old) => (old.path === path ? { path, data: old.data } : { path }));
    schedule(dispatch, () => request<T>(path)).then(
      (data) => {
        if (alive) set({ path, data });
      },
      (e) => {
        if (alive)
          set({
            path,
            error: message(e, en),
            status: e instanceof ApiError ? e.status : undefined,
          });
      },
    );
    return () => {
      alive = false;
    };
  }, [path, rev, en, dispatch]);
  return {
    ...(state.path === path ? state : {}),
    retry: () => dispatch(invalidate()),
  };
}
export function useCommand() {
  const dispatch = useAppDispatch();
  const { en, notify } = useApp();
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [busy, setBusy] = useState(false);
  const run = useCallback(
    async <T>(fn: () => Promise<T>, ok?: (v: T) => void, change = true) => {
      if (lock.current) return;
      lock.current = true;
      setBusy(true);
      try {
        const data = await schedule(dispatch, fn, change);
        if (mounted.current) ok?.(data);
      } catch (e) {
        if (mounted.current) notify(message(e, en));
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [dispatch, en, notify],
  );
  const write = <T = unknown>(
    path: string,
    method: Method,
    body?: Body,
    ok?: (v: T) => void,
  ) =>
    run(
      () => request<T>(path, method, body),
      ok || (() => notify(en ? "Saved" : "जतन केले")),
    );
  return { busy, run, write };
}
