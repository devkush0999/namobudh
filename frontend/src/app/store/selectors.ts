import { demo } from "../api/config";
import { createSelector } from "@reduxjs/toolkit";
import { persisted, type Values } from "../../model";
import type { RootState } from "./rootReducer";

export const selectDemoSignedIn = (state: RootState) =>
  demo ? state.auth.demoSignedIn : !!state.remote.userId;
export const selectLocalValues = (state: RootState) => state.local.values;
export const selectLocalReady = (state: RootState) => state.local.ready;
export const selectStorageIssue = (state: RootState) =>
  state.local.storageIssue;
export const selectPracticeSessions = (state: RootState) =>
  state.practice.sessions;
export const selectLedger = (state: RootState) => state.records;

// Preserve the view model and the v1 storage format during migration.
export const selectAppValues = createSelector(
  [selectLocalValues, selectDemoSignedIn],
  (values, signedIn): Values => ({ ...values, signed: signedIn ? "1" : "0" }),
);

export const selectSnapshot = createSelector(
  [selectAppValues, selectPracticeSessions, selectLedger],
  (values, sessions, ledger) => ({ v: persisted(values), sessions, ledger }),
);
