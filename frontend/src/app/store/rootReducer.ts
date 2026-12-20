import { remoteReducer } from "../api/slice";
import { combineReducers } from "@reduxjs/toolkit";
import { authReducer } from "../../features/auth/slice";
import { practiceReducer } from "../../features/practice/slice";
import { recordsReducer } from "./recordsSlice";
import { localReducer } from "./valuesSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  remote: remoteReducer,
  local: localReducer,
  practice: practiceReducer,
  records: recordsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
