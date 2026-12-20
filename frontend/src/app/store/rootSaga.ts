import { remoteSaga } from "../api/saga";
import { SagaIterator } from "redux-saga";
import { all, fork, takeEvery } from "redux-saga/effects";
import { resetAlerts } from "../../reminders";
import { appReset } from "./actions";
import { persistenceSaga } from "./persistenceSaga";

export function* rootSaga(): SagaIterator {
  yield all([
    fork(persistenceSaga),
    fork(remoteSaga),
    takeEvery(appReset.type, resetAlerts),
  ]);
}
