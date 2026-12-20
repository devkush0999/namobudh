import type { Dispatch } from "@reduxjs/toolkit";
import { requested } from "./slice";
import { accountId } from "./client";
type Task = {
  run: () => Promise<unknown>;
  ok: (value: unknown) => void;
  fail: (reason: unknown) => void;
  change: boolean;
  account?: string;
};
const jobs = new Map<number, Task>();
let seq = 0;
// Pass only an opaque reference through Redux. Tokens, form data and image bytes stay out of actions.
export function schedule<T>(
  dispatch: Dispatch,
  run: () => Promise<T>,
  change = false,
) {
  return new Promise<T>((ok, fail) => {
    const id = ++seq;
    jobs.set(id, {
      run,
      ok: (value) => ok(value as T),
      fail,
      change,
      account: accountId(),
    });
    dispatch(requested(id));
  });
}
export function consume(id: number) {
  const task = jobs.get(id);
  jobs.delete(id);
  return task;
}
