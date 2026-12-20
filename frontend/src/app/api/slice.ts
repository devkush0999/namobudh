import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { demo } from "./config";
const slice = createSlice({
  name: "remote",
  initialState: {
    ready: demo,
    userId: "",
    pending: 0,
    revision: 0,
    restoreError: false,
  },
  reducers: {
    sessionReady(s, a: PayloadAction<string>) {
      s.ready = true;
      s.userId = a.payload;
      s.restoreError = false;
      s.revision++;
    },
    restoreFailed(s) {
      s.ready = true;
      s.restoreError = true;
    },
    requested(s, _a: PayloadAction<number>) {
      s.pending++;
    },
    settled(s) {
      s.pending = Math.max(0, s.pending - 1);
    },
    invalidate(s) {
      s.revision++;
    },
  },
});
export const { sessionReady, restoreFailed, requested, settled, invalidate } =
  slice.actions;
export const remoteReducer = slice.reducer;
