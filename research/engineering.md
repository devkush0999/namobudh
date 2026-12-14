# Engineering handoff | Research proposal

[PRD](phase-1/README.md) · [Acceptance cases](phase-1/rules.md)

The local reference includes a Go service with temple-specific fields and a public event route. Retain familiar discovery, staff and revision workflows. Treat place, organiser and eligibility as separate Namo Budha concepts from the first schema review. [Existing directory service](../../research/hindughar/backend/internal/directory/service.go) · [Existing API routes](../../research/hindughar/backend/internal/httpapi/handler.go)

The [pilot build contract](phase-1/build.md) selects Expo, TypeScript, Express, Prisma and PostgreSQL for the new module plan. The local reference lives in the sibling research workspace.

## Delivery options

For pilot parity, evaluate a separate Go service based on the existing directory patterns, PostgreSQL, Expo React Native with TypeScript, public event web and a staff console. If the team chooses Node.js instead, use Express controllers, services and Prisma repositories with the same domain contract. Estimate development effort after checking how many existing web and mobile views assume one institution controls all sessions. Keep deployments, user accounts, secrets and push credentials isolated by project.

```mermaid
flowchart LR
  Reader[Public web and mobile] --> API[Directory and programme API]
  Desk[Committee desk] --> API
  Review[Staff console] --> API
  API --> DB[(PostgreSQL)]
  DB --> Worker[Reminder and correction worker]
  Worker --> Push[Opted-in devices]
  Reader --> Centre[Approved centre application page]
```

## Minimal contracts to prototype

| Resource | Constraints |
| --- | --- |
| places, aliases, organisers | Unique place ID, locality and preferred display name. Separate venue owner and content publisher. Moderated aliases indexed by locality |
| grants | Actor, organisation, place, capability, validity and revocation time. Authorise each mutation server-side |
| occurrences, revisions | Stable public ID, current revision, UTC instants and original IANA zone, spoken language, access mode, application URL, room and review timestamps. Unique occurrence plus version |
| subscriptions, reminders | One active preference per place and account. Separate occurrence reminders per device. Global mute precedes dispatch |
| outbox, delivery attempts | Store the event revision with each job. Deduplicate by occurrence, revision, recipient, channel and purpose. Check current status before retry |
| invitation grants | Expiring hashed link token plus guest approval for private mode. Guest lists visible only to host. Exclude from search, public analytics and shared caches |

**Reads** Proposed GET /v1/public/places and GET /v1/public/events/{publicId} return only the latest safe representation. Use a partial index for upcoming published occurrences by place and start, cursor pagination and small images. Cache public place metadata separately from rapidly changing notices. Revalidate on opening a shared URL. Private routes use authenticated requests and no-store responses.

**Writes** Proposed POST /v1/occurrences/{id}/revisions takes expectedVersion, idempotency key, action, reason and changed fields. Transaction checks scoped grant and current version, appends one revision and audit entry, changes the current pointer, suppresses old pending jobs and commits one outbox event. Stale writes return conflict. Replay with a different payload under the same key is rejected. Worker retries use capped backoff and a failure queue. Recheck version, consent and cancellation just before sending.

**Data quality** Store the approved original text and translation source revision. Require explicit publisher confirmation for every date. Keep attendance and applications centre-managed. Store public applications links only after destination review. For a shared device offer generic notification previews, clear protected state at sign-out and verify deletion requests. Pilot privacy review should cover retention, withdrawal and applicable commencement dates. [MeitY commencement](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf#page=2) · [DPDP Rules](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf#page=24)

**Release validation** Use separate development, staging and production secrets. GitHub Actions runs typing, domain rules, PostgreSQL integration and public-link smoke tests before staging. Use synthetic notices for EAS internal Android and iOS builds. Test deep links after fresh install and from background, plus Marathi typography, large text and dark mode. Rehearse backup restore, app rollback and dispatch pause. Measure correction-to-visible latency, queue age, duplicate deliveries and API errors. Load test a burst from one widely forwarded notice before major-event distribution.
