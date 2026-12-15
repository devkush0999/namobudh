import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Values } from "../../model";
import {
  appReset,
  localDataReadFailed,
  localDataRestored,
  localDataSaved,
  localDataWriteFailed,
} from "./actions";

type LocalState = {
  values: Values;
  ready: boolean;
  storageIssue: "read" | "write" | null;
};

const initialState: LocalState = {
  values: {},
  ready: false,
  storageIssue: null,
};

const localSlice = createSlice({
  name: "local",
  initialState,
  reducers: {
    valuesPatched(state, action: PayloadAction<Values>) {
      Object.assign(state.values, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(localDataRestored, (state, { payload }) => {
        const { signed: _legacySession, ...values } = payload.v;
        state.values = values;
        state.ready = true;
        state.storageIssue = null;
      })
      .addCase(localDataReadFailed, (state) => {
        state.ready = true;
        state.storageIssue = "read";
      })
      .addCase(localDataWriteFailed, (state) => {
        state.storageIssue = "write";
      })
      .addCase(localDataSaved, (state) => {
        state.storageIssue = null;
      })
      .addCase(appReset, (state) => {
        const { lang, onboardingVersion } = state.values;
        state.values = {
          ...(lang && { lang }),
          ...(onboardingVersion && { onboardingVersion }),
        };
      });
  },
});

export const { valuesPatched } = localSlice.actions;
export const localReducer = localSlice.reducer;
