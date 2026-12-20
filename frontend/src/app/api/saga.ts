import type { SagaIterator } from "redux-saga";
import { call, put, select, take, takeEvery } from "redux-saga/effects";
import { demo } from "./config";
import { ApiError, restore, accountId } from "./client";
import { consume } from "./jobs";
import {
  invalidate,
  sessionReady,
  restoreFailed,
  requested,
  settled,
} from "./slice";
import type { RootState } from "../store/rootReducer";
import {
  appReset,
  localDataRestored,
  localDataReadFailed,
} from "../store/actions";
import { empty } from "../../records";
import { readLocalSnapshot } from "../store/storage";

function* syncAccount(id: string): SagaIterator {
  const previous: string = yield select((s: RootState) => s.remote.userId);
  if (previous === id) {
    yield put(sessionReady(id));
    return;
  }
  const lang: string | undefined = yield select(
    (s: RootState) => s.local.values.lang,
  );
  if (id) {
    let local;
    try {
      local = yield call(readLocalSnapshot, id);
    } catch {
      yield put(localDataReadFailed());
      local = { v: {}, sessions: [], ledger: empty };
    }
    if (id !== accountId()) return;
    yield put(
      localDataRestored({
        ...local,
        v: { lang: lang || "mr", ...local.v, onboardingVersion: "1" },
      }),
    );
  } else {
    yield put(appReset());
  }
  yield put(sessionReady(id));
}
function* execute({ payload }: ReturnType<typeof requested>): SagaIterator {
  const task = consume(payload);
  if (!task) return;
  try {
    const value = yield call(task.run);
    if (task.account !== accountId())
      yield call(syncAccount, accountId() || "");
    else if (task.change) yield put(invalidate());
    task.ok(value);
  } catch (e) {
    if (task.account && !accountId()) yield call(syncAccount, "");
    task.fail(e);
  } finally {
    yield put(settled());
  }
}
export function* remoteSaga(): SagaIterator {
  if (demo) return;
  yield takeEvery(requested.type, execute);
  yield take([localDataRestored.type, localDataReadFailed.type]);
  try {
    const id = yield call(restore);
    yield call(syncAccount, id || "");
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) yield put(sessionReady(""));
    else yield put(restoreFailed());
  }
}
