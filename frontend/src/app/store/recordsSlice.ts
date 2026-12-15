import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { empty, reduceLedger, type LedgerChange } from "../../records";
import { appReset, localDataRestored } from "./actions";

const recordsSlice = createSlice({
  name: "records",
  initialState: empty,
  reducers: {
    ledgerChanged(state, { payload }: PayloadAction<LedgerChange>) {
      return reduceLedger(state, payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(localDataRestored, (_state, { payload }) => payload.ledger)
      .addCase(appReset, () => empty);
  },
});

export const { ledgerChanged } = recordsSlice.actions;
export const recordsReducer = recordsSlice.reducer;
