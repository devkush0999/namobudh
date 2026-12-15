# Mobile structure and polish

[Project pillars](pillars.md) · [Expo setup](../frontend/README.md)

## Where code belongs

Descriptive screen components live in `frontend/src/features/<feature>/screens`. Examples include `auth/screens/VerifyPhoneScreen.tsx` and `babasaheb/screens/LibraryScreen.tsx`. The route registry in `frontend/src/routes.ts` keeps the original IDs for navigation, web hashes, field state, tests and the Stitch inventory.

Keep feature-specific components and rules near their screens. Practice controls, lesson content and reading guides now live in their own features. Shared controls stay in `components.tsx` and `controls.tsx`. Cross-feature records and storage stay shared.

Use `frontend/src/theme.ts` for the light palette, font families and weights, text sizes, line heights, spacing, radii and control sizes. Use `styles.ts` for shared layouts. During a screen polish pass, give its local styles descriptive names and replace duplicated layouts where it makes the screen easier to maintain. Primary buttons use a 52-point minimum height. Shared icon controls use 44 points, and input layouts and OTP cells use 48 points where applied.

## Redux and Redux Saga in the Expo app

[Store](../frontend/src/app/store/configureStore.ts) · [Root reducer](../frontend/src/app/store/rootReducer.ts) · [Root saga](../frontend/src/app/store/rootSaga.ts) · [Selectors](../frontend/src/app/store/selectors.ts)

Redux owns the demo session, practice history, community ledger and shared preferences and form values. Screens can use the typed hooks. Existing screens still use their view model, with values and actions backed by Redux. Navigation and screen-local inputs remain in React. The email, password and OTP never enter the Redux store. The mobile verification draft is transient and excluded from persistence.

The persistence saga restores the existing `namo.native.v1` snapshot before showing the app. It can read older snapshots that contain values and sessions only. Writes run one at a time and use the newest store snapshot when queued changes arrive during a write. All slices handle the same reset action. The root saga also handles cancellation of local reminders on reset.

## Layout for the API phase

The store and its root reducer and root saga already exist. Add feature API and saga files when there is a real server workflow. Keep network DTOs and mapping in the feature API module. Keep selectors, reducers and sagas independent of screen components.

~~~text
src/
  app/store/
    configureStore.ts       # Middleware and typed store
    rootReducer.ts          # Combine feature reducers
    rootSaga.ts             # Start feature watchers
  features/<feature>/
    screens/
    types.ts                # Domain and UI types
    api.ts                  # Requests, response DTOs and mapping
    slice.ts                # Redux Toolkit reducer and generated actions
    actions.ts              # Separate workflow events only if needed
    selectors.ts            # Feature queries and derived state
    saga.ts                 # Complex async or multi-step workflows
~~~

Start backend work after mobile frontend sign-off. Use the verified user journeys as the API contract. Preserve locally owned state such as practice preferences unless there is a clear need to sync it.

## First screen batch

| Route | Updated screen | Change |
| --- | --- | --- |
| A01 and A02 | Authentication entry and mobile verification | Email sign-in and registration, Google and Apple previews, and Indian mobile OTP. The finish action sets the local demo membership flag. Passwords and codes stay in component state. The phone draft uses an excluded route key. |
| B02 | Life Journey | Aligned timeline markers and a rail for milestones. |
| B03 | Library | Search field fits the available width, filters wrap, empty state explains how to recover. |

Continue screen by screen. Record the route, the change and the verification for each batch. Physical Android and iOS visual checks remain part of the mobile release pillar.
