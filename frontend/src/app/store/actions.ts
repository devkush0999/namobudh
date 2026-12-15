import { createAction } from "@reduxjs/toolkit";
import type { Session, Values } from "../../model";
import type { Ledger } from "../../records";

export type LocalSnapshot = {
  v: Values;
  sessions: Session[];
  ledger: Ledger;
};

export const localDataRestored =
  createAction<LocalSnapshot>("localData/restored");
export const localDataReadFailed = createAction("localData/readFailed");
export const localDataWriteFailed = createAction("localData/writeFailed");
export const localDataSaved = createAction("localData/saved");
export const appReset = createAction("app/reset");
