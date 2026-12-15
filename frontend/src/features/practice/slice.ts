import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { appReset, localDataRestored } from "../../app/store/actions";
import type { Session } from "../../model";

const practiceSlice = createSlice({
  name: "practice",
  initialState: { sessions: [] as Session[] },
  reducers: {
    practiceCompleted(state, { payload }: PayloadAction<Session>) {
      state.sessions.unshift(payload);
      if (state.sessions.length > 200) state.sessions.length = 200;
    },
    practiceHistoryCleared(state) {
      state.sessions = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(localDataRestored, (state, { payload }) => {
        state.sessions = payload.sessions;
      })
      .addCase(appReset, (state) => {
        state.sessions = [];
      });
  },
});

export const { practiceCompleted, practiceHistoryCleared } =
  practiceSlice.actions;
export const practiceReducer = practiceSlice.reducer;
