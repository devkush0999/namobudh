import { createSlice } from "@reduxjs/toolkit";
import { appReset, localDataRestored } from "../../app/store/actions";

const authSlice = createSlice({
  name: "auth",
  initialState: { demoSignedIn: false },
  reducers: {
    demoSignInCompleted(state) {
      state.demoSignedIn = true;
    },
    demoSignedOut(state) {
      state.demoSignedIn = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(localDataRestored, (state, { payload }) => {
        state.demoSignedIn = payload.v.signed === "1";
      })
      .addCase(appReset, (state) => {
        state.demoSignedIn = false;
      });
  },
});

export const { demoSignInCompleted, demoSignedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
