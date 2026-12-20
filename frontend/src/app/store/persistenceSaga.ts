import { demo } from "../api/config";
import { sessionReady } from "../api/slice";
import type { RootState } from "./rootReducer";
import { isAnyOf } from "@reduxjs/toolkit";
import { buffers, type SagaIterator } from "redux-saga";
import { actionChannel, call, put, select, take } from "redux-saga/effects";
import { demoSignInCompleted, demoSignedOut } from "../../features/auth/slice";
import {
  practiceCompleted,
  practiceHistoryCleared,
} from "../../features/practice/slice";
import { photoKeys, removePhotos } from "../../media";
import {
  appReset,
  localDataReadFailed,
  localDataRestored,
  localDataSaved,
  localDataWriteFailed,
  type LocalSnapshot,
} from "./actions";
import { ledgerChanged } from "./recordsSlice";
import { selectLedger, selectLocalValues, selectSnapshot } from "./selectors";
import { readLocalSnapshot, writeLocalSnapshot } from "./storage";
import { valuesPatched } from "./valuesSlice";

const isLocalChange = isAnyOf(
  valuesPatched,
  ledgerChanged,
  practiceCompleted,
  practiceHistoryCleared,
  demoSignInCompleted,
  demoSignedOut,
  appReset,
  sessionReady,
);

export function* persistenceSaga(): SagaIterator {
  // While a write is in flight, the next write will use the newest store state.
  const changes = yield actionChannel(isLocalChange, buffers.sliding(1));
  let lastSaved: string | undefined;
  let savedPhotos = new Set<string>();
  try {
    const restored: LocalSnapshot = yield call(readLocalSnapshot);
    yield put(localDataRestored(restored));
    lastSaved = JSON.stringify(restored);
    savedPhotos = photoKeys(restored.ledger, restored.v);
  } catch {
    yield put(localDataReadFailed());
  }

  while (true) {
    const action = yield take(changes);
    if (!demo && action.type === appReset.type) continue;
    const state: RootState = yield select();
    if (!demo && !state.remote.ready) continue;
    const snapshot: LocalSnapshot = selectSnapshot(state);
    if (!demo) {
      const { signed, ...v } = snapshot.v;
      const json = JSON.stringify({ ...snapshot, v });
      const cacheKey = state.remote.userId + "|" + json;
      if (cacheKey === lastSaved) continue;
      try {
        yield call(writeLocalSnapshot, json, state.remote.userId);
        lastSaved = cacheKey;
        yield put(localDataSaved());
      } catch {
        yield put(localDataWriteFailed());
      }
      continue;
    }
    const json = JSON.stringify(snapshot);
    if (json !== lastSaved) {
      try {
        yield call(writeLocalSnapshot, json);
        lastSaved = json;
        yield put(localDataSaved());
      } catch {
        yield put(localDataWriteFailed());
        continue;
      }
    }

    const savedReferences = photoKeys(snapshot.ledger, snapshot.v);
    const currentLedger = yield select(selectLedger);
    const currentValues = yield select(selectLocalValues);
    const retained = new Set([
      ...savedReferences,
      ...photoKeys(currentLedger, currentValues),
    ]);
    try {
      yield call(removePhotos, savedPhotos, retained);
      savedPhotos = retained;
    } catch {
      // Cleanup can retry on the next change. The snapshot was already saved.
    }
  }
}
