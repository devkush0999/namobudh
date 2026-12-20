# Namo Budha backend map

See the [delivery log](backend-roadmap.md) for setup, role assumptions, feature rules and outstanding release work.

## Request flow

~~~mermaid
flowchart LR
  App[Expo or Postman] --> Router[Go HTTP router]
  Router --> Session[JWT and active session]
  Session --> Input[Typed input and request timeout]
  Input --> Run[Quota and transaction]
  Run --> Action[Feature action]
  Action --> PG[(PostgreSQL)]
  PG --> Inbox[In-app notifications]
  Router --> Public[Public editorial reads]
  Public --> PG
~~~

1. Start at [cmd/api/main.go](../backend/cmd/api/main.go). It creates one shared pool and starts delivery and maintenance workers.
2. [HTTP routes](../backend/internal/httpapi/product.go) bind a method and path to a typed Go action. The authenticated account ID comes from middleware. A body field cannot override it. Public content has a separate handler for ETags.
3. [Store.Run](../backend/internal/product/store.go) validates resource IDs, applies a write quota and executes each action in a PostgreSQL transaction. Successful POST acknowledgements and their request digests share the transaction. A rollback releases the key for a retry.
4. Feature actions use parameterized SQL through the transaction. SQL statements enforce actor scope close to the write. The product package currently keeps action logic and feature SQL together. Auth and profile use separate repository interfaces.
5. [HTTP integration tests](../backend/internal/httpapi/product_test.go) exercise these paths. Run [the check script](../backend/scripts/check-backend.sh) against a disposable migrated database.

## Why a transaction matters

When two members request the last seat, the first transaction locks the occurrence. The other waits. The count runs in a separate statement after locking, so the second transaction sees the first committed guest. A repeated RSVP from that guest succeeds. Another member receives 409 when the occurrence is full.

When a customer withdraws during provider acceptance, both writes lock the same enquiry. A stale version cannot overwrite the winner. On contact lookup the API checks both grants, current status, service visibility and block state again. Do not store contact responses in shared client caches.

## Operating limits

Pool limits apply per process. Budget the sum across replicas against PostgreSQL capacity with headroom for workers, maintenance, administrators and migrations. Session validation currently uses the primary database on every private call. Measure pool wait, p95 and p99 latency, errors, lock waits, table growth and notification fan-out in staging. The 50,000 concurrent user target has no capacity claim yet.

Before production, measure slow substring searches, expensive content queries and cancellation fan-out with realistic village sizes. Review query plans before adding indexes. Move large notification fan-outs to a durable queue if request time increases. Keep recipient eligibility checks at dispatch. Never cache contact or guest decisions at a CDN. Restrict logging of request bodies, tokens and contact details.

## Product route index

All paths below use /v1. The [auth guide](backend-auth.md) covers login and session lifecycle. The [account guide](backend-account-profile.md) covers linking and profiles. Postman includes additional examples for invalid input and session failures.

### [centres.go](../backend/internal/product/centres.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/centres/{id}/follow` | Unfollow |
| `GET /v1/centres/{id}` | CentreInfo |
| `GET /v1/following` | Following |
| `GET /v1/villages/{id}/audit` | Audit |
| `GET /v1/villages/{id}/centres` | Centres |
| `GET /v1/villages/{id}/claims` | Claims |
| `GET /v1/villages/{id}/suggestions` | CentreQueue |
| `POST /v1/centres/{id}/claims` | Claim |
| `POST /v1/centres/{id}/decision` | DecideCentre |
| `POST /v1/claims/{id}/decision` | DecideCentre |
| `POST /v1/villages/{id}/centres` | Suggest |
| `PUT /v1/centres/{id}/follow` | Follow |

### [changes.go](../backend/internal/product/changes.go)

| Method and route | Action |
| --- | --- |
| `GET /v1/centres/{id}/events` | CentreEvents |
| `GET /v1/villages/{id}/changes` | Changes |
| `POST /v1/changes/{id}/decision` | DecideChange |
| `POST /v1/submissions/{id}/changes` | Propose |

### [community.go](../backend/internal/product/community.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/circles/{id}/memberships/me` | LeaveCircle |
| `DELETE /v1/submissions/{id}` | Remove |
| `GET /v1/circles/{id}/requests` | Requests |
| `GET /v1/circles/{id}/threads` | Threads |
| `GET /v1/submissions/me` | Mine |
| `GET /v1/threads/{id}/replies` | Replies |
| `GET /v1/villages/{id}/circles` | Circles |
| `GET /v1/villages/{id}/reviews` | Reviews |
| `POST /v1/circles/{id}/decision` | DecideMember |
| `POST /v1/circles/{id}/memberships` | JoinCircle |
| `POST /v1/circles/{id}/threads` | CreateThread |
| `POST /v1/reviews/{id}/decision` | Review |
| `POST /v1/threads/{id}/replies` | CreateReply |

### [content.go](../backend/internal/product/content.go)

| Method and route | Action |
| --- | --- |
| `GET /v1/content` | ReadContent |
| `GET /v1/content/{id}` | ReadContent |
| `GET /v1/editorial` | Drafts |
| `POST /v1/editorial` | Draft |
| `POST /v1/editorial/{id}/discard` | DiscardDraft |
| `POST /v1/editorial/{id}/publish` | Publish |
| `POST /v1/editorial/{id}/withdraw` | Withdraw |

### [directory.go](../backend/internal/product/directory.go)

| Method and route | Action |
| --- | --- |
| `GET /v1/listings` | Directory |
| `GET /v1/listings/{id}` | ListingDetail |
| `GET /v1/services` | Directory |
| `PATCH /v1/listings/{id}/availability` | AvailabilityChange |
| `POST /v1/listings` | CreateListing |
| `POST /v1/listings/{id}/services` | CreateService |

### [enquiries.go](../backend/internal/product/enquiries.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/enquiries/{id}/contact/me` | Revoke |
| `GET /v1/enquiries` | Enquiries |
| `GET /v1/enquiries/{id}` | EnquiryDetail |
| `GET /v1/enquiries/{id}/contact` | Contact |
| `POST /v1/enquiries/{id}/close` | Respond |
| `POST /v1/enquiries/{id}/decision` | Respond |
| `POST /v1/enquiries/{id}/estimates` | Quote |
| `POST /v1/services/{id}/enquiries` | CreateEnquiry |
| `PUT /v1/enquiries/{id}/contact/me` | Grant |

### [events.go](../backend/internal/product/events.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/events/{id}/rsvp/me` | RSVP |
| `DELETE /v1/events/{id}/save` | UnsaveEvent |
| `GET /v1/events/me` | MyEvents |
| `GET /v1/events/{id}` | EventDetail |
| `GET /v1/villages/{id}/calendar` | Calendar |
| `GET /v1/villages/{id}/events` | Events |
| `POST /v1/events` | CreateEvent |
| `PUT /v1/events/{id}/rsvp/me` | RSVP |
| `PUT /v1/events/{id}/save` | SaveEvent |

### [family.go](../backend/internal/product/family.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/family/{id}` | CancelFamily |
| `DELETE /v1/family/{id}/link` | RevokeLink |
| `GET /v1/centres/{id}/venue-checks` | VenueChecks |
| `GET /v1/family` | FamilyList |
| `GET /v1/family/{id}/guests` | GuestQueue |
| `POST /v1/centres/{id}/family` | FamilyRequest |
| `POST /v1/family/request` | RequestGuest |
| `POST /v1/family/{id}/guests` | DecideGuest |
| `POST /v1/family/{id}/verify` | VerifyVenue |
| `PUT /v1/family/open` | OpenUnlisted |
| `PUT /v1/family/{id}/link` | Rotate |

### [operations.go](../backend/internal/product/operations.go)

| Method and route | Action |
| --- | --- |
| `GET /v1/notifications/settings` | Settings |
| `GET /v1/staff/support` | Tickets |
| `GET /v1/support` | Tickets |
| `GET /v1/villages/{id}/moderators` | Moderators |
| `GET /v1/villages/{id}/overview` | Overview |
| `POST /v1/support` | Ticket |
| `POST /v1/support/{id}/answer` | Answer |
| `POST /v1/villages/{id}/circles` | NewCircle |
| `POST /v1/villages/{id}/moderators` | ManageModerator |
| `PUT /v1/notifications/settings` | SavePreferences |

### [photos.go](../backend/internal/product/photos.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/photos/{id}` | DeletePhoto |
| `GET /v1/listings/{id}/photos` | Photos |
| `GET /v1/photos/{id}` | ReadPhoto |
| `GET /v1/villages/{id}/photos` | PhotoQueue |
| `POST /v1/listings/{id}/photos` | UploadPhoto |
| `POST /v1/photos/{id}/decision` | DecidePhoto |

### [safety.go](../backend/internal/product/safety.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/submissions/{id}/like` | Unlike |
| `GET /v1/notifications` | Notices |
| `GET /v1/reports/me` | MyReports |
| `GET /v1/villages/{id}/reports` | ReportQueue |
| `POST /v1/reports` | Report |
| `POST /v1/reports/{id}/decision` | Resolve |
| `PUT /v1/notifications/read` | MarkAll |
| `PUT /v1/notifications/{id}/read` | MarkRead |
| `PUT /v1/submissions/{id}/like` | Like |

### [villages.go](../backend/internal/product/villages.go)

| Method and route | Action |
| --- | --- |
| `DELETE /v1/blocks/{id}` | Unblock |
| `DELETE /v1/villages/{id}/membership` | LeaveVillage |
| `GET /v1/blocks` | Blocks |
| `GET /v1/villages` | Villages |
| `PUT /v1/blocks/{id}` | Block |
| `PUT /v1/villages/{id}/membership` | JoinVillage |
